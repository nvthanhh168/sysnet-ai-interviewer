/**
 * Candidate Context & Profile Grounding — Nguyễn Viết Thành
 * Pre-loaded background editable in Settings & persisted in localStorage.
 */
(function (global) {
  const DEFAULT_CANDIDATE_PROFILE = {
    fullName: "Nguyễn Viết Thành",
    location: "Ho Chi Minh City, Vietnam",
    portfolioUrl: "https://my-portfolio-nvthanh.vercel.app/",
    headline: "System & Network Engineer",
    currentRole:
      "System & Network Engineer at Công ty Cổ phần Công nghệ & Truyền thông Việt Nam (VNTT) (04/2026 – Present), managing enterprise IT infrastructure across multiple branches.",
    previousExperience: [
      "IT Support & Network Specialist at Sunflower Media (07/2024 – 04/2026)",
      "IT Support & Network Specialist at Srithai Việt Nam (01/2024 – 07/2024)",
      "IT Support Intern at Linfox Logistics Vietnam (06/2023 – 12/2023, WMS Go-Live support)",
    ],
    keyProjects: [
      {
        title: "Microsoft 365 Migration",
        summary:
          "Migrated 400+ mailboxes from MDaemon to Exchange Online with minimal downtime; configured Hybrid Identity (Entra ID / Azure AD Connect) and Microsoft Intune.",
      },
      {
        title: "Active Directory Infrastructure",
        summary:
          "Built and administered AD DS, Group Policy Objects (GPO), and enterprise user/permission management.",
      },
      {
        title: "Enterprise Network Infrastructure",
        summary:
          "Designed and operated multi-branch networks using Cisco, Aruba, Ruijie, and FortiGate (VLAN, VPN, Routing, Switching, Firewall).",
      },
      {
        title: "Endpoint Security",
        summary:
          "Deployed Kaspersky Endpoint Security, endpoint policies, and security compliance.",
      },
    ],
    education:
      "B.Eng. in Information Technology, Thủ Dầu Một University (2019–2024)",
    certifications: [
      "CCNA (NGN Networking Academy, 2026)",
      "Microsoft Pro Administrator (NGN Networking Academy, 2026)",
      "Linux System Administrator (NGN Networking Academy, 2026)",
      "LPIC-2 (NGN Networking Academy, 2026)",
    ],
    englishGoal:
      "Practicing English for technical & behavioral interviews (clear structure, accurate SysNet vocabulary, confident delivery).",
    customNotes:
      "Focus on multi-branch enterprise operations, Microsoft 365 & Hybrid AD troubleshooting, FortiGate/Cisco/Aruba/Ruijie networking, Linux LPIC-2 administration, and concise STAR stories in English.",
  };

  const FOCUS_AREAS = [
    {
      id: "all",
      label: "All-Round",
      labelVi: "Tổng hợp toàn diện",
      shortLabel: "All-Round",
      description: "Balanced rotation across M365/AD, Network, Linux/Win, Security & Behavioral",
    },
    {
      id: "m365-ad",
      label: "Microsoft 365 & Hybrid AD",
      labelVi: "M365, Exchange Online & Hybrid AD",
      shortLabel: "M365 & AD",
      description: "MDaemon → Exchange Online, Entra ID Connect, Intune, AD DS, GPO",
    },
    {
      id: "network-firewall",
      label: "Network & Firewall",
      labelVi: "Mạng doanh nghiệp & Firewall",
      shortLabel: "Network & FW",
      description: "Cisco, Aruba, Ruijie, FortiGate, VLAN, VPN, Routing, Switching, SD-WAN",
    },
    {
      id: "sysadmin",
      label: "Windows/Linux SysAdmin",
      labelVi: "Quản trị Windows & Linux (LPIC-2)",
      shortLabel: "Win/Linux",
      description: "Linux LPIC-2, systemd, performance triage, Nginx/HA, Windows DNS/DHCP/AD",
    },
    {
      id: "security-endpoint",
      label: "Security & Endpoint",
      labelVi: "Bảo mật & Endpoint",
      shortLabel: "Security",
      description: "Kaspersky Endpoint Security, Intune compliance, Conditional Access, Incident Response",
    },
    {
      id: "behavioral",
      label: "Behavioral / Career",
      labelVi: "Hành vi & Định hướng (STAR)",
      shortLabel: "Behavioral",
      description: "English self-intro, STAR migration stories, stakeholder comms, career growth",
    },
  ];

  const DIFFICULTY_LEVELS = {
    1: {
      level: 1,
      code: "L1",
      name: "Foundational / Easy",
      nameVi: "Cơ bản / Dễ",
      round: "HR & Technical Screen",
      badgeClass: "badge-l1",
      description: "Core concepts, terminology, and clear English fundamentals.",
    },
    2: {
      level: 2,
      code: "L2",
      name: "Operational / Medium",
      nameVi: "Vận hành & Xử lý sự cố / Trung bình",
      round: "Junior–Mid System & Network",
      badgeClass: "badge-l2",
      description: "Day-to-day enterprise troubleshooting, configs, and real workflows.",
    },
    3: {
      level: 3,
      code: "L3",
      name: "Architecture & Migration / Hard",
      nameVi: "Kiến trúc, Migration & Bảo mật / Khó",
      round: "Senior Multi-site Architecture",
      badgeClass: "badge-l3",
      description: "Zero-downtime migrations, multi-branch resilience, trade-offs & security design.",
    },
    4: {
      level: 4,
      code: "L4",
      name: "Crisis & Leadership / Expert",
      nameVi: "Sự cố nghiêm trọng & Dẫn dắt / Hardcore",
      round: "High-Pressure Incident Escalation",
      badgeClass: "badge-l4",
      description: "P1 outages, ransomware containment, SLA recovery, executive communication.",
    },
  };

  const INTERVIEWER_PERSONAS = [
    { id: "auto", label: "Auto / Adaptive (By Level)", desc: "Matches round tone to L1 → L4 progression" },
    { id: "hr", label: "HR & General Screen", desc: "Friendly clarity, motivation, English fluency & fit" },
    { id: "mid", label: "Junior–Mid SysNet Lead", desc: "Practical tickets, CLI verification & daily ops" },
    { id: "senior", label: "Senior Multi-site Architect", desc: "Deep design trade-offs, scalability & security" },
    { id: "crisis", label: "Incident Commander / Crisis", desc: "High-pressure P1 triage, containment & comms" },
  ];

  const INTERVIEW_GOALS = [
    {
      id: "sysnet-english",
      label: "SysNet Engineer · English Focus",
      labelVi: "System & Network Engineer (Thiên về tiếng Anh)",
      shortLabel: "Goal: SysNet EN",
      description:
        "Prioritizes fluent, natural English phrasing, clear STAR/step-by-step delivery, and accurate SysNet terminology grounded in your real CV.",
      promptGuidance:
        "Target Role: System & Network Engineer with strong English technical communication. Coach concise, confident English phrasing, active verbs, and crystal-clear explanation of hands-on work at VNTT, Sunflower Media, Srithai, and Linfox.",
      managerBridgeEn: "",
      managerBridgeVi: "",
    },
    {
      id: "infra-deepdive",
      label: "Network / Security / M365 Deep-Dive",
      labelVi: "Chuyên sâu Hạ tầng Mạng, Bảo mật & M365",
      shortLabel: "Goal: Net/Sec/M365",
      description:
        "Drills deep hands-on configuration, CLI verification, and multi-site resilience across Cisco/Aruba/Ruijie/FortiGate, M365/Hybrid AD, Linux LPIC-2, and Kaspersky.",
      promptGuidance:
        "Target Role: Hands-on Infrastructure Specialist (Network, Security & Microsoft 365). Emphasize concrete commands, architecture trade-offs, security controls, and real implementation proof from the 400+ MDaemon→Exchange migration, Hybrid Entra ID/Intune, FortiGate/Cisco/Aruba/Ruijie, Kaspersky, and LPIC-2 Linux.",
      managerBridgeEn:
        "In production, I always back these controls with CLI verification, automated monitoring, and documented change checklists.",
      managerBridgeVi:
        "Trên hệ thống production, tôi luôn kết hợp kiểm chứng bằng CLI, giám sát tự động và checklist thay đổi rõ ràng.",
    },
    {
      id: "it-infra-manager",
      label: "Long-Term: IT Infrastructure Manager",
      labelVi: "Định hướng IT Infrastructure Manager / IT Manager",
      shortLabel: "Goal: IT Infra Manager",
      description:
        "Frames your real hands-on CV with SLA ownership, multi-branch standardization, risk/change governance, vendor management & team enablement — without inventing unverified titles.",
      promptGuidance:
        "Long-Term Career Target: IT Infrastructure Manager / IT Manager. Keep the candidate's ACTUAL verified hands-on background (never fabricate managerial titles they haven't held), but coach them to frame their real VNTT multi-branch ops, 400+ mailbox migration, Linfox WMS Go-Live, and security deployments through an IT Manager lens: SLA/uptime impact, standardization across branches, risk mitigation, change control, cost/vendor efficiency, and stakeholder communication.",
      managerBridgeEn:
        "Looking at this with an IT Infrastructure Manager mindset—building on my hands-on multi-branch work at VNTT—I also tie technical execution to clear SLAs, standardized runbooks across sites, and proactive risk communication with business leads.",
      managerBridgeVi:
        "Nhìn theo tư duy định hướng IT Infrastructure Manager — từ nền tảng vận hành đa chi nhánh thực tế tại VNTT — tôi luôn gắn việc triển khai kỹ thuật với SLA rõ ràng, chuẩn hóa runbook đồng bộ các chi nhánh và truyền thông rủi ro chủ động với quản lý nghiệp vụ.",
    },
    {
      id: "cio-vision",
      label: "Long-Term: Head of IT / CIO Vision",
      labelVi: "Định hướng chiến lược Head of IT / CIO",
      shortLabel: "Goal: CIO Vision",
      description:
        "Connects your real infrastructure projects to business continuity, security governance, digital transformation & ROI — while staying 100% faithful to your actual CV.",
      promptGuidance:
        "Long-Term Career Target: Head of IT / CIO Vision. Strictly preserve the candidate's actual verified career history (NEVER invent executive roles or fake stats), while coaching them to connect their real hands-on achievements (MDaemon→Exchange Online digital workplace modernization, multi-branch network resilience at VNTT, Kaspersky/Intune security compliance, WMS Go-Live business support) to executive themes: business continuity, security governance, operational scalability, and measurable business value.",
      managerBridgeEn:
        "From a long-term IT leadership perspective grounded in my hands-on infrastructure background, the real goal isn't just keeping devices up—it's aligning cloud modernization, security compliance, and multi-branch resilience directly with business continuity and growth.",
      managerBridgeVi:
        "Từ góc nhìn định hướng lãnh đạo CNTT (Head of IT / CIO) xuất phát từ nền tảng hạ tầng thực chiến của tôi, mục tiêu cuối cùng không chỉ là giữ thiết bị chạy ổn mà là gắn hiện đại hóa cloud, tuân thủ bảo mật và độ sẵn sàng đa chi nhánh trực tiếp với tính liên tục và tăng trưởng của doanh nghiệp.",
    },
  ];

  function getInterviewGoal(goalId) {
    return INTERVIEW_GOALS.find((g) => g.id === goalId) || INTERVIEW_GOALS[0];
  }

  function buildStrictGroundingRules() {
    return [
      "STRICT PROFILE GROUNDING & ANTI-FABRICATION RULES:",
      "1. You MUST ONLY cite companies, roles, dates, projects, tools, education, and certifications explicitly listed in the Candidate Profile.",
      "2. NEVER fabricate unverified employers, inflated user/server numbers, managerial titles the candidate has not held, or tools/projects absent from the profile.",
      "3. When coaching for long-term targets (e.g., IT Infrastructure Manager or CIO Vision), elevate the candidate's *perspective, framing, and leadership mindset* using their REAL verified projects (e.g., VNTT multi-branch ops, 400+ mailbox MDaemon→Exchange Online migration, Hybrid Entra ID/Intune, AD DS/GPO, Cisco/Aruba/Ruijie/FortiGate, Kaspersky Endpoint Security, Sunflower Media, Srithai Việt Nam, Linfox WMS Go-Live, Thủ Dầu Một University, and 2026 CCNA/MS Pro Admin/Linux SysAdmin/LPIC-2 certs).",
    ].join("\n");
  }

  function buildProfileContextText(profile) {
    const p = profile || DEFAULT_CANDIDATE_PROFILE;
    const projectsText = (p.keyProjects || [])
      .map((proj, idx) => `  ${idx + 1}. ${proj.title}: ${proj.summary}`)
      .join("\n");
    const prevExpText = (p.previousExperience || [])
      .map((item) => `  - ${item}`)
      .join("\n");
    const certText = (p.certifications || []).join("; ");

    return [
      `Candidate Name: ${p.fullName}`,
      `Location: ${p.location}`,
      `Portfolio URL: ${p.portfolioUrl}`,
      `Current Role: ${p.currentRole}`,
      `Previous Experience:\n${prevExpText}`,
      `Key Projects:\n${projectsText}`,
      `Education: ${p.education}`,
      `Certifications (2026): ${certText}`,
      `English Goal: ${p.englishGoal}`,
      p.customNotes ? `Candidate Custom Prep Notes: ${p.customNotes}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  function cloneDefaultProfile() {
    return JSON.parse(JSON.stringify(DEFAULT_CANDIDATE_PROFILE));
  }

  global.SysNetApp = global.SysNetApp || {};
  global.SysNetApp.Profile = {
    DEFAULT_CANDIDATE_PROFILE,
    FOCUS_AREAS,
    DIFFICULTY_LEVELS,
    INTERVIEWER_PERSONAS,
    INTERVIEW_GOALS,
    getInterviewGoal,
    buildProfileContextText,
    buildStrictGroundingRules,
    cloneDefaultProfile,
  };
})(window);
