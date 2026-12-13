/**
 * Built-in Offline Mock Interviewer, Profile-Grounded Evaluator & Tutor Engine
 * Supports 2B ("Không biết -> Giải thích & Gợi ý trả lời theo hồ sơ")
 * and 2C (Profile cross-referencing & Interview Goal customization without fabrication).
 */
(function (global) {
  const EXPLAIN_COMMAND_PATTERNS = [
    /^(giải thích|giai thich|không biết|khong biet|ko biết|ko biet|k biết|k biet|chưa biết|chua biet|gợi ý trả lời|goi y tra loi|gợi ý theo hồ sơ|goi y theo ho so|trả lời giúp|tra loi giup|trả lời mẫu|tra loi mau|explain|idk|i don'?t know|don'?t know|help me|tutor|suggest answer|sample answer|chỉ giúp|dạy tôi|day toi)\b/i,
    /\b(giải thích cho tôi|giai thich cho toi|không biết câu này|khong biet cau nay|gợi ý trả lời|goi y tra loi|gợi ý theo hồ sơ|explain this|cái này không biết|cai nay khong biet)\b/i,
  ];

  const HINT_COMMAND_PATTERNS = [/^(hint|gợi ý từ khóa|goi y tu khoa|keywords|từ khóa|tu khoa|gợi ý|goi y)$/i];

  // Verified profile evidence detectors (strictly anchored to Nguyễn Viết Thành's real CV)
  const VERIFIED_CV_SIGNALS = [
    { label: "VNTT Multi-branch SysNet (04/2026–Present)", re: /\b(vntt|multi-?branch|nhiều chi nhánh|đa chi nhánh)\b/i },
    { label: "400+ Mailboxes MDaemon → Exchange Online", re: /\b(400|mdaemon|exchange online|migration)\b/i },
    { label: "Hybrid Identity (Entra ID / Azure AD Connect) & Intune", re: /\b(entra|azure ad|hybrid identity|intune)\b/i },
    { label: "Active Directory (AD DS & GPO)", re: /\b(active directory|ad ds|gpo|group policy)\b/i },
    { label: "Enterprise Network (Cisco / Aruba / Ruijie / FortiGate)", re: /\b(cisco|aruba|ruijie|fortigate|fortios)\b/i },
    { label: "Endpoint Security (Kaspersky Endpoint Security)", re: /\b(kaspersky|ksc|endpoint security)\b/i },
    { label: "Linfox Logistics (WMS Go-Live)", re: /\b(linfox|wms|go-live)\b/i },
    { label: "Sunflower Media / Srithai Việt Nam", re: /\b(sunflower|srithai)\b/i },
    { label: "Thủ Dầu Một Univ & 2026 Certs (CCNA, MS Pro, Linux, LPIC-2)", re: /\b(thủ dầu một|thu dau mot|ccna|lpic-?2|microsoft pro|linux system administrator)\b/i },
  ];

  function detectChatCommand(rawInput) {
    const text = String(rawInput || "").trim();
    if (!text) return null;

    if (EXPLAIN_COMMAND_PATTERNS.some((re) => re.test(text))) {
      if (
        text.length <= 95 ||
        /^(giải thích|giai thich|không biết|khong biet|gợi ý trả lời|goi y tra loi|gợi ý theo hồ sơ|explain|idk)/i.test(
          text
        )
      ) {
        return "explain";
      }
    }
    if (HINT_COMMAND_PATTERNS.some((re) => re.test(text))) {
      return "hint";
    }
    return null;
  }

  function pickNextQuestion({ topic = "all", level = 1, excludeIds = [] }) {
    const bank = global.SysNetApp.QuestionBank;
    let pool = bank.getQuestionsByFilter({ topic, level, excludeIds });

    if (!pool.length) {
      pool = bank.getQuestionsByFilter({ topic, level: null, excludeIds });
      if (pool.length) {
        pool.sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level));
        return pool[0];
      }
    }

    if (!pool.length) {
      pool = bank.getQuestionsByFilter({ topic, level, excludeIds: [] });
    }

    if (!pool.length) {
      pool = bank.getQuestionsByFilter({ topic, level: null, excludeIds: [] });
    }
    if (!pool.length) {
      pool = bank.ALL_QUESTIONS;
    }

    const pickIdx = Math.floor(Math.random() * Math.min(pool.length, 3));
    return pool[pickIdx] || pool[0];
  }

  function detectLanguageMix(text) {
    const tokens = String(text || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!tokens.length) return "mixed";

    const viDiacriticRe =
      /[ăâđêôơưáàảãạắằẳẵặấầẩẫậéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
    const viCommonNoAccentRe =
      /^(khong|nhung|trong|cung|duoc|nhieu|nguoi|dung|truy|cap|mang|may|chu|cau|hinh)$/i;

    let viWords = 0;
    let enWords = 0;
    tokens.forEach((raw) => {
      const w = raw.replace(/[^a-zA-ZÀ-ỹ0-9-]/g, "");
      if (!w) return;
      if (viDiacriticRe.test(w) || viCommonNoAccentRe.test(w)) {
        viWords += 1;
      } else if (/[a-zA-Z]{2,}/.test(w)) {
        enWords += 1;
      }
    });

    const total = viWords + enWords || 1;
    const viRatio = viWords / total;
    const enRatio = enWords / total;

    if (enRatio >= 0.82 && viWords <= 2) return "en";
    if (viRatio >= 0.65) return "vi";
    return "mixed";
  }

  function detectProfileEvidence(text) {
    return VERIFIED_CV_SIGNALS.filter((sig) => sig.re.test(text)).map((sig) => sig.label);
  }

  function buildGoalAdaptedAnswers(baseEn, baseVi, interviewGoalId) {
    const goalObj = global.SysNetApp.Profile.getInterviewGoal(interviewGoalId);
    if (!goalObj || !goalObj.managerBridgeEn) {
      return { en: baseEn, vi: baseVi, goalObj };
    }
    const en = `${String(baseEn || "").trim()} ${goalObj.managerBridgeEn}`;
    const vi = `${String(baseVi || "").trim()} ${goalObj.managerBridgeVi}`;
    return { en, vi, goalObj };
  }

  function buildGoalCoachingNote(interviewGoalId, question, usedAnchors) {
    const topic = question?.topic || "m365-ad";
    if (interviewGoalId === "it-infra-manager") {
      return "Mục tiêu IT Infrastructure Manager / IT Manager: Giữ nguyên kinh nghiệm thực tế trong hồ sơ (không bịa chức danh), nhưng khi chốt câu trả lời hãy nâng tầm sang góc nhìn quản trị — nêu tác động tới SLA/uptime đa chi nhánh tại VNTT, cách chuẩn hóa quy trình (SOP/runbook) cho đội nhóm, kiểm soát rủi ro thay đổi (change control) và báo cáo minh bạch với quản lý nghiệp vụ.";
    }
    if (interviewGoalId === "cio-vision") {
      return "Mục tiêu dài hạn Head of IT / CIO Vision: Từ nền tảng thực chiến thật của bạn (migrate 400+ mailbox MDaemon→Exchange Online, vận hành đa chi nhánh VNTT, bảo mật Kaspersky/Intune, hỗ trợ WMS Go-Live tại Linfox), hãy gắn giải pháp kỹ thuật với 3 giá trị cấp lãnh đạo: Business Continuity (liên tục kinh doanh), Security Governance (quản trị rủi ro) và Scalability (khả năng mở rộng theo tăng trưởng công ty).";
    }
    if (interviewGoalId === "infra-deepdive") {
      return `Mục tiêu chuyên sâu Hạ tầng Mạng / Bảo mật / M365: Với câu hỏi mảng ${topic}, nhà tuyển dụng kỹ thuật sẽ đào sâu câu lệnh xác minh thực tế (CLI/PowerShell), các ngoại lệ (edge cases) và cách bạn kiểm chứng sau khi xử lý để đảm bảo không ảnh hưởng chi nhánh khác.`;
    }
    return usedAnchors.length
      ? "Mục tiêu System & Network Engineer (Thiên về tiếng Anh): Bạn đã lồng ghép tốt dẫn chứng từ hồ sơ! Hãy luyện nói trôi chảy theo khung 3 nhịp tiếng Anh: Context (In my current/previous role...) → Concrete Action (First I..., then I verified with...) → Business Result (minimal downtime / stable multi-branch ops)."
      : "Mục tiêu System & Network Engineer (Thiên về tiếng Anh): Để câu trả lời bằng tiếng Anh không bị giống sách giáo khoa, hãy chèn ngay 1 câu mở dẫn chứng thực tế từ hồ sơ như: 'In my real experience migrating 400+ mailboxes from MDaemon to Exchange Online...' hoặc 'Across multi-branch networks with FortiGate and Cisco/Aruba/Ruijie at VNTT...'.";
  }

  function buildProfileAlignment(question, userAnswer, interviewGoalId) {
    const usedAnchors = detectProfileEvidence(userAnswer);
    const suggestedAnchors =
      question?.profileAnchors && question.profileAnchors.length
        ? question.profileAnchors
        : [
            "VNTT System & Network Engineer (04/2026–Present, Multi-branch)",
            "400+ Mailboxes MDaemon → Exchange Online & Hybrid Entra ID/Intune",
            "Cisco / Aruba / Ruijie / FortiGate & Kaspersky Endpoint Security",
          ];

    let weavingAdviceVi = "";
    if (usedAnchors.length >= 2) {
      weavingAdviceVi = `Rất thuyết phục! Bạn đã lồng ghép tự nhiên kinh nghiệm thực tế từ hồ sơ (${usedAnchors
        .slice(0, 2)
        .join(", ")}). Khi phỏng vấn thật, nhớ giữ số liệu trung thực đúng như CV (400+ mailbox, đa chi nhánh VNTT, WMS Go-Live tại Linfox, 4 chứng chỉ 2026) và chốt bằng kết quả cụ thể.`;
    } else if (usedAnchors.length === 1) {
      weavingAdviceVi = `Bạn đã nhắc được 1 điểm từ hồ sơ (${usedAnchors[0]}). Để tăng độ tin cậy, bạn có thể gắn thêm bối cảnh thực tế từ: ${suggestedAnchors
        .slice(0, 2)
        .join(" hoặc ")} — giúp nhà tuyển dụng thấy bạn thực sự đã vận hành chứ không chỉ học lý thuyết.`;
    } else {
      weavingAdviceVi = `Câu trả lời của bạn hiện còn thiên về lý thuyết chung và chưa lồng ghép dẫn chứng thực tế từ hồ sơ Nguyễn Viết Thành. Hãy thử kết nối trực tiếp với kinh nghiệm có thật của bạn: ${suggestedAnchors
        .slice(0, 2)
        .join(" · ")} (giữ đúng sự thật hồ sơ, không cần phóng đại).`;
    }

    return {
      usedAnchors,
      suggestedAnchors,
      weavingAdviceVi,
      goalCoachingVi: buildGoalCoachingNote(interviewGoalId, question, usedAnchors),
    };
  }

  function evaluateAnswerOffline({ question, userAnswer, difficultyMode, interviewGoal = "sysnet-english" }) {
    const clean = String(userAnswer || "").trim();
    const lower = clean.toLowerCase();
    const words = clean.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const langMix = detectLanguageMix(clean);

    const clusters = Array.isArray(question.expectedKeywords) ? question.expectedKeywords : [];
    const matched = [];
    const missed = [];

    clusters.forEach((cluster) => {
      const hit = (cluster.terms || []).some((term) => lower.includes(term.toLowerCase()));
      if (hit) {
        matched.push(cluster.label);
      } else {
        missed.push(cluster.label);
      }
    });

    const hasCliOrTools =
      /(\bgpupdate\b|\bgpresult\b|\bdiagnose\b|\bshow\b|\bsystemctl\b|\bjournalctl\b|\bdmesg\b|\blsof\b|\bdf -i\b|\brepadmin\b|\bdcdiag\b|\bdsregcmd\b|\bss -\b|\bnslookup\b|\bpowershell\b|\bfortigate\b|\bintune\b|\bentra\b|\bkaspersky\b|\bksc\b|\bcisco\b|\baruba\b|\bruijie\b|\bmdaemon\b|\bexchange\b|\bstar\b|\bimpact\b|\beta\b)/i.test(
        clean
      );
    const hasSequenceStructure =
      /(\bfirst\b|\bsecond\b|\bnext\b|\bthen\b|\bfinally\b|\bstep\b|\b1\.|\b2\.|đầu tiên|tiếp theo|thứ nhất|thứ hai|cuối cùng|bước)/i.test(
        clean
      );

    const profileAlignment = buildProfileAlignment(question, clean, interviewGoal);
    const hasProfileProof = profileAlignment.usedAnchors.length > 0;

    const coverageRatio = clusters.length ? matched.length / clusters.length : Math.min(1, wordCount / 45);
    let technical = Math.round((2.5 + coverageRatio * 6.3 + (hasCliOrTools ? 1.0 : 0) + (hasProfileProof ? 0.3 : 0)) * 10) / 10;
    let completeness =
      Math.round(
        (2.0 +
          coverageRatio * 4.9 +
          Math.min(1.6, wordCount / 32) +
          (hasSequenceStructure ? 0.9 : 0) +
          (hasProfileProof ? 0.6 : 0)) *
          10
      ) / 10;
    let clarity =
      Math.round(
        (3.5 +
          Math.min(2.5, wordCount / 22) +
          (hasSequenceStructure ? 1.6 : 0.4) +
          (langMix === "en" ? 1.8 : langMix === "mixed" ? 1.1 : 0.5)) *
          10
      ) / 10;

    if (wordCount < 10) {
      technical = Math.min(technical, 4.0);
      completeness = Math.min(completeness, 3.0);
      clarity = Math.min(clarity, 4.5);
    }

    technical = Math.max(1.5, Math.min(10, technical));
    completeness = Math.max(1.5, Math.min(10, completeness));
    clarity = Math.max(2.0, Math.min(10, clarity));

    const score = Math.round((technical * 0.45 + completeness * 0.3 + clarity * 0.25) * 10) / 10;

    let verdict = "Needs Fundamentals";
    let progressionAdvice = "step_down";
    if (score >= 8.2) {
      verdict = "Strong";
      progressionAdvice = "level_up";
    } else if (score >= 7.0) {
      verdict = "Solid";
      progressionAdvice = difficultyMode === "progressive" ? "level_up" : "stay";
    } else if (score >= 5.2) {
      verdict = "Developing";
      progressionAdvice = "stay";
    }

    const strengths = [];
    matched.forEach((m) => strengths.push(`Đã chạm đúng ý cốt lõi: ${m}.`));
    if (hasCliOrTools) {
      strengths.push("Có đề cập công cụ/lệnh thực chiến (CLI/Admin Console/hệ thống thực tế) — rất thuyết phục trong phỏng vấn.");
    }
    if (hasProfileProof) {
      strengths.push(`Biết lồng ghép dẫn chứng thật từ hồ sơ (${profileAlignment.usedAnchors[0]}).`);
    }
    if (hasSequenceStructure) {
      strengths.push("Trình bày có thứ tự từng bước rõ ràng, dễ theo dõi.");
    }
    if (langMix === "en" && wordCount >= 18) {
      strengths.push("Chủ động trả lời trọn vẹn bằng tiếng Anh — rất tốt cho mục tiêu phỏng vấn kỹ thuật tiếng Anh.");
    }
    if (!strengths.length) {
      strengths.push("Bạn đã chủ động đưa ra hướng tiếp cận ban đầu; hãy xem phần bổ sung & đối chiếu hồ sơ bên dưới để nâng cấp câu trả lời.");
    }

    const gaps = [];
    missed.forEach((m) => gaps.push(`Cần bổ sung thêm ý quan trọng: ${m}.`));
    if (!hasProfileProof) {
      gaps.push("Chưa gắn dẫn chứng từ kinh nghiệm thực tế của bạn (VNTT / dự án M365 400+ mailbox / FortiGate-Cisco-Aruba-Ruijie / Linfox WMS / chứng chỉ 2026).");
    }
    if (!hasCliOrTools && question.topic !== "behavioral") {
      gaps.push("Nên nêu ít nhất 1–2 lệnh CLI hoặc console kiểm chứng thực tế (PowerShell, FortiOS `diagnose`, Cisco `show`, hoặc Linux `systemctl`/`journalctl`).");
    }
    if (wordCount < 25) {
      gaps.push("Câu trả lời còn hơi ngắn — nên giải thích rõ thêm 'Why (Tại sao)' và 'How to verify (Cách kiểm chứng sau khi xử lý)'.");
    }
    if (!gaps.length) {
      gaps.push("Độ phủ kỹ thuật rất tốt! Chỉ cần giữ nhịp nói tự tin và liên kết rõ kết quả vận hành là đạt mức ấn tượng.");
    }

    let englishCoaching = "";
    if (langMix === "vi") {
      englishCoaching =
        "Bạn đang trả lời chủ yếu bằng tiếng Việt — hoàn toàn ổn để kiểm tra tư duy kỹ thuật! Bước tiếp theo: bấm nút Listen (EN) ở câu trả lời mẫu bên dưới và tập nói lại bằng các khung nối tiếng Anh: 'First, I isolate...', 'To verify this, I run...', 'In my experience at VNTT / during my 400+ mailbox migration...'.";
    } else if (langMix === "mixed") {
      englishCoaching =
        "Cách pha Việt–Anh (Viet-English) giúp bạn không bị khựng ý tưởng. Để nói mượt hoàn toàn bằng tiếng Anh khi phỏng vấn thật, hãy thay các cụm tiếng Việt bằng cấu trúc khung ngắn: 'First, I verify...', 'Next, I check...', 'Based on my hands-on work with...'.";
    } else {
      englishCoaching =
        "Phản xạ tiếng Anh tốt! Để câu nói sắc bén và tự tin hơn trước Hiring Manager, hãy dùng động từ chủ động ('I audited', 'I isolated', 'I enforced', 'I verified') và gắn trực tiếp với dự án thật trong CV của bạn.";
    }

    const mentor = explainOffline(question, interviewGoal);

    return {
      score,
      verdict,
      subscores: {
        technical: Math.round(technical * 10) / 10,
        completeness: Math.round(completeness * 10) / 10,
        clarity: Math.round(clarity * 10) / 10,
      },
      strengths: strengths.slice(0, 4),
      gaps: gaps.slice(0, 4),
      englishCoaching,
      profileAlignment,
      talkingPoints: mentor.talkingPoints,
      progressionAdvice,
      upgradedAnswerEn: mentor.modelAnswerEn,
      upgradedAnswerVi: mentor.modelAnswerVi,
      goalLabel: mentor.goalLabel,
    };
  }

  function explainOffline(question, interviewGoal = "sysnet-english") {
    const goalObj = global.SysNetApp.Profile.getInterviewGoal(interviewGoal);

    if (question && question.mentor) {
      const m = question.mentor;
      const adapted = buildGoalAdaptedAnswers(m.modelAnswerEn, m.modelAnswerVi, interviewGoal);
      const fallbackTalkingPoints = (question.hints || []).slice(0, 4).map((h) => `**Key Point:** ${h}`);

      return {
        ...m,
        profileAnchors: m.profileAnchors || question.profileAnchors || [
          "VNTT System & Network Engineer (Multi-branch)",
          "400+ Mailboxes MDaemon → Exchange Online & Hybrid AD/Intune",
          "Cisco / Aruba / Ruijie / FortiGate & Kaspersky Endpoint Security",
        ],
        talkingPoints:
          Array.isArray(m.talkingPoints) && m.talkingPoints.length
            ? m.talkingPoints
            : fallbackTalkingPoints,
        modelAnswerEn: adapted.en,
        modelAnswerVi: adapted.vi,
        goalLabel: goalObj.label,
      };
    }

    // Fallback mentor payload for dynamically generated AI questions when offline
    const hintBullets = (question?.hints || []).map((h, i) => `${i + 1}. Tập trung triển khai/kiểm tra yếu tố: ${h}.`);
    const baseEn =
      "Drawing from my hands-on System and Network Engineer experience at VNTT managing multi-branch infrastructure—as well as my 400+ mailbox migration from MDaemon to Exchange Online and network/security operations across Cisco, Aruba, Ruijie, FortiGate, Linux, and Kaspersky—I approach this systematically: first, I confirm the exact scope of impact and capture logs before making changes; second, I isolate the root cause layer by layer; third, I apply a safe, reversible fix; and finally, I verify end-to-end stability and document preventive controls.";
    const baseVi =
      "Từ kinh nghiệm thực tế làm System & Network Engineer quản lý hạ tầng đa chi nhánh tại VNTT — cũng như dự án migrate hơn 400 mailbox từ MDaemon sang Exchange Online và vận hành mạng/bảo mật với Cisco, Aruba, Ruijie, FortiGate, Linux, Kaspersky — tôi tiếp cận bài toán này có hệ thống: đầu tiên xác định phạm vi ảnh hưởng và thu thập log trước khi thay đổi; thứ hai cô lập nguyên nhân theo từng lớp; thứ ba áp dụng giải pháp an toàn có thể hoàn tác; và cuối cùng kiểm chứng toàn trình cùng bổ sung biện pháp phòng ngừa.";
    const adapted = buildGoalAdaptedAnswers(baseEn, baseVi, interviewGoal);

    return {
      coreConceptVi: `Câu hỏi này kiểm tra năng lực thực tế ở mảng ${question?.topic || "System & Network Engineering"} (cấp độ L${question?.level || 1}). Bạn nên tiếp cận theo 3 tầng: hiểu bản chất giao thức/dịch vụ, cô lập nguyên nhân theo từng lớp (Layer 1 → Layer 7 hoặc Client → Network → Server), và luôn có bước kiểm chứng sau khi xử lý.`,
      enterpriseWhyVi:
        "Trong hạ tầng đa chi nhánh như VNTT, quy trình chẩn đoán có hệ thống và ghi nhận tài liệu giúp giảm thời gian gián đoạn (MTTR) và hạn chế rủi ro tái diễn sự cố.",
      stepsVi: hintBullets.length
        ? hintBullets
        : [
            "1. Xác định phạm vi ảnh hưởng (1 người dùng, 1 VLAN hay toàn bộ chi nhánh).",
            "2. Kiểm tra log, trạng thái dịch vụ và cấu hình cốt lõi trước khi thay đổi.",
            "3. Áp dụng biện pháp khắc phục an toàn (luôn backup/snapshot trước thay đổi production).",
            "4. Xác minh lại end-to-end và đề xuất giải pháp phòng ngừa lâu dài.",
          ],
      commands: `# Checklist kiểm tra nhanh đa nền tảng
# Windows/AD : gpresult /r | repadmin /replsummary | dsregcmd /status
# FortiGate  : get system ha status | diagnose debug flow | get vpn ipsec tunnel summary
# Linux      : systemctl status <svc> | journalctl -u <svc> -xe | ss -tulnp | df -i`,
      profileAnchors: [
        "VNTT System & Network Engineer (04/2026–Present, Multi-branch)",
        "400+ Mailboxes MDaemon → Exchange Online + Hybrid Entra ID/Intune",
        "Cisco / Aruba / Ruijie / FortiGate · Kaspersky · 2026 Certs (CCNA, MS Pro, Linux, LPIC-2)",
      ],
      talkingPoints: [
        "**Scope & Logs First:** Xác định phạm vi ảnh hưởng và chụp log/backup trước khi sửa production.",
        "**Layer-by-Layer Triage:** Khoanh vùng bài bản (Client → Network/Firewall → Server/Identity).",
        "**Real CV Anchor:** Gắn dẫn chứng thực tế tại VNTT, dự án M365 400+ mailbox, mạng FortiGate/Cisco/Aruba/Ruijie hoặc LPIC-2.",
        "**Verify & Prevent:** Kiểm chứng end-to-end với người dùng và chuẩn hóa SOP/monitoring phòng tái diễn.",
      ],
      modelAnswerEn: adapted.en,
      modelAnswerVi: adapted.vi,
      goalLabel: goalObj.label,
      confidenceCheck: {
        questionEn: "Quick check: What is the very first thing you should determine before touching any server or firewall config during an incident?",
        questionVi: "Kiểm tra nhanh: Điều đầu tiên bạn cần xác định trước khi chạm vào cấu hình server hay firewall trong một sự cố là gì?",
        quickAnswerVi: "Xác định phạm vi ảnh hưởng (1 máy, 1 VLAN hay nhiều chi nhánh) và thu thập log/trạng thái hiện tại kèm bản backup cấu hình trước khi thay đổi!",
      },
    };
  }

  global.SysNetApp = global.SysNetApp || {};
  global.SysNetApp.MockEngine = {
    detectChatCommand,
    pickNextQuestion,
    evaluateAnswerOffline,
    explainOffline,
  };
})(window);
