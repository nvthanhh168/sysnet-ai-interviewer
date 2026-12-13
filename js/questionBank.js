/**
 * Curated Bilingual SysNet Interview Question Bank (L1 Easy -> L4 Expert)
 * Grounded in Nguyễn Viết Thành's real projects, certifications, and VNTT multi-branch ops.
 */
(function (global) {
  const QUESTION_BANK = [
    // =========================================================================
    // 1. MICROSOFT 365 & HYBRID AD (m365-ad)
    // =========================================================================
    {
      id: "m365-l1-hybrid-id",
      topic: "m365-ad",
      level: 1,
      round: "HR & Technical Screen",
      tags: ["Hybrid Identity", "Entra ID", "AD DS", "PHS"],
      questionEn:
        "In a Hybrid Identity setup connecting on-premises Active Directory (AD DS) to Microsoft Entra ID, what is the role of Microsoft Entra Connect (Azure AD Connect), and why is Password Hash Synchronization (PHS) commonly chosen?",
      questionVi:
        "Trong mô hình Hybrid Identity kết nối Active Directory tại chỗ (AD DS) với Microsoft Entra ID, vai trò của Microsoft Entra Connect (Azure AD Connect) là gì, và tại sao Password Hash Synchronization (PHS) thường được ưu tiên lựa chọn?",
      hints: [
        "Single identity across on-prem & M365",
        "Hash of a hash (never plaintext)",
        "Resilience if on-prem DC goes offline",
        "Supports Entra ID Protection / leaked credentials",
      ],
      expectedKeywords: [
        { label: "Entra Connect syncs users/groups/passwords", terms: ["sync", "đồng bộ", "connect", "user", "group", "attribute", "identity"] },
        { label: "Password Hash Sync (hash-of-hash security)", terms: ["hash", "phs", "mật khẩu", "password", "plaintext", "sha", "pbkdf2"] },
        { label: "Cloud resilience during on-prem outage", terms: ["offline", "outage", "sập", "downtime", "availability", "resilien", "cloud", "dc"] },
        { label: "Single Sign-On / seamless M365 login", terms: ["sso", "single sign", "m365", "exchange", "intune", "đăng nhập"] },
      ],
      mentor: {
        coreConceptVi:
          "Microsoft Entra Connect (trước đây gọi là Azure AD Connect) là cầu nối đồng bộ đối tượng (Users, Groups, Contacts, Devices) từ Active Directory on-premises (AD DS) lên Microsoft Entra ID để nhân viên dùng chung 1 tài khoản cho cả máy trạm nội bộ lẫn Microsoft 365 (Exchange Online, Teams, Intune). Password Hash Synchronization (PHS) đồng bộ 'hash của bản hash' mật khẩu (đã qua PBKDF2/SHA-256) chứ không bao giờ gửi mật khẩu dạng chữ rõ lên cloud.",
        enterpriseWhyVi:
          "Ở doanh nghiệp nhiều chi nhánh như VNTT hay sau khi migrate từ MDaemon lên Exchange Online, PHS giúp user vẫn đăng nhập được email/Teams ngay cả khi đường truyền về phòng server chính hoặc Domain Controller gặp sự cố — đồng thời giảm chi phí vận hành so với AD FS và tận dụng được tính năng phát hiện mật khẩu rò rỉ (Leaked Credentials) của Entra ID Protection.",
        stepsVi: [
          "1. Cài đặt Entra Connect trên một member server (không nên cài trực tiếp trên DC nếu có thể) và chọn PHS + Seamless SSO.",
          "2. Chuẩn hóa UPN suffix (ví dụ chuyển `.local` sang domain công khai `@company.com`) bằng IdFix trước khi sync.",
          "3. Kiểm tra lịch đồng bộ mặc định (30 phút/lần) và theo dõi lỗi trên Synchronization Service Manager hoặc Entra Connect Health.",
          "4. Bật thêm Staging Server dự phòng để failover nhanh khi server sync chính bảo trì.",
        ],
        commands: `# Kiểm tra cấu hình và ép đồng bộ Delta trên server Entra Connect
Import-Module ADSync
Get-ADSyncScheduler
Start-ADSyncSyncCycle -PolicyType Delta

# Kiểm tra lỗi trùng lặp UPN / proxyAddresses trước khi sync
# Chạy Microsoft IdFix tool hoặc kiểm tra AD attribute:
Get-ADUser -Filter * -Properties UserPrincipalName, proxyAddresses | Select Name, UserPrincipalName`,
        modelAnswerEn:
          "Microsoft Entra Connect synchronizes identities—such as users, groups, and attributes—from on-premises Active Directory to Microsoft Entra ID so employees can use a single corporate identity across local resources and Microsoft 365. I prefer Password Hash Synchronization because it only syncs a salted hash-of-a-hash rather than plaintext passwords, requires minimal infrastructure compared to AD FS, and keeps cloud sign-ins working even if an on-premises Domain Controller or WAN link goes down. During my 400+ mailbox migration to Exchange Online, combining PHS with Seamless SSO made the transition smooth for end users.",
        modelAnswerVi:
          "Microsoft Entra Connect đồng bộ định danh — như user, group và thuộc tính — từ Active Directory tại chỗ lên Microsoft Entra ID để nhân viên dùng một tài khoản duy nhất cho cả tài nguyên nội bộ lẫn Microsoft 365. Tôi ưu tiên Password Hash Synchronization vì nó chỉ đồng bộ chuỗi hash của bản hash chứ không gửi mật khẩu gốc, ít tốn hạ tầng hơn AD FS, và vẫn cho phép đăng nhập cloud ngay cả khi Domain Controller nội bộ hoặc đường WAN bị gián đoạn. Trong dự án migrate hơn 400 mailbox lên Exchange Online, việc kết hợp PHS với Seamless SSO giúp người dùng chuyển đổi rất mượt mà.",
        confidenceCheck: {
          questionEn: "Quick check: If your on-premises WAN link drops for 2 hours and you use PHS, can remote users still sign in to Exchange Online?",
          questionVi: "Kiểm tra nhanh: Nếu đường truyền WAN về trụ sở bị đứt 2 tiếng và bạn đang dùng PHS, nhân viên làm từ xa có còn đăng nhập Exchange Online được không?",
          quickAnswerVi: "Có! Vì Entra ID đã lưu bản hash mật khẩu trên cloud, xác thực diễn ra trực tiếp trên cloud mà không cần liên hệ về Domain Controller tại chỗ.",
        },
      },
    },
    {
      id: "m365-l1-gpo-order",
      topic: "m365-ad",
      level: 1,
      round: "HR & Technical Screen",
      tags: ["AD DS", "GPO", "LSDOU", "Troubleshooting"],
      questionEn:
        "Can you explain the Group Policy Object (GPO) processing order in Active Directory (LSDOU), and which commands you use when a policy does not apply to a user's workstation?",
      questionVi:
        "Bạn có thể giải thích thứ tự áp dụng Group Policy Object (GPO) trong Active Directory (LSDOU) và các câu lệnh bạn dùng khi một chính sách không được áp dụng xuống máy trạm của người dùng không?",
      hints: [
        "Local → Site → Domain → OU (last writer wins)",
        "Enforced vs Block Inheritance",
        "gpupdate /force & gpresult /r or /h",
        "Security Filtering & WMI / DNS check",
      ],
      expectedKeywords: [
        { label: "LSDOU processing order", terms: ["lsdou", "local", "site", "domain", "ou", "organizational unit"] },
        { label: "Precedence / Enforced / Block Inheritance", terms: ["enforced", "block", "inheritance", "ghi đè", "overwrite", "last", "ưu tiên"] },
        { label: "gpupdate / gpresult verification commands", terms: ["gpupdate", "gpresult", "rsop", "report", "event viewer"] },
        { label: "Scope/Filtering/DNS checks", terms: ["security filter", "authenticated users", "dns", "sysvol", "replication", "wmi", "loopback"] },
      ],
      mentor: {
        coreConceptVi:
          "GPO trong Active Directory được áp theo thứ tự LSDOU: Local → Site → Domain → Organizational Unit (từ OU cha đến OU con). Nguyên tắc cốt lõi là 'áp sau cùng sẽ thắng' (last writer wins) nếu có xung đột thiết lập. Tuy nhiên, cờ 'Enforced' (trên GPO cấp cao) sẽ ghi đè 'Block Inheritance' (ở OU cấp dưới).",
        enterpriseWhyVi:
          "Trong môi trường doanh nghiệp, bạn thường dùng GPO để khóa USB, map ổ đĩa mạng, đẩy cấu hình proxy/Wi-Fi hoặc cài agent bảo mật. Hiểu rõ LSDOU giúp tránh tình trạng 2 GPO đá nhau gây lỗi phân quyền hàng loạt hoặc lỗ hổng bảo mật.",
        stepsVi: [
          "1. Xác nhận máy trạm đã trỏ đúng DNS về Domain Controller nội bộ và còn trust với domain.",
          "2. Chạy `gpupdate /force` (hoặc đăng xuất/khởi động lại với Computer/Startup policy).",
          "3. Xuất báo cáo thực tế bằng `gpresult /h C:\\temp\\gpo.html` hoặc `gpresult /r /scope computer` để xem GPO nào được áp và GPO nào bị lọc bỏ (Denied).",
          "4. Kiểm tra Security Filtering (chắc chắn Domain Computers có quyền Read), Link Enabled, WMI Filter và Event Viewer (GroupPolicy Operational log).",
        ],
        commands: `# Ép cập nhật GPO ngay lập tức
gpupdate /force

# Xem nhanh các GPO đang áp cho User và Computer (chạy với quyền Admin)
gpresult /r

# Xuất báo cáo HTML đầy đủ để soi xung đột và GPO bị lọc bỏ
gpresult /h C:\\Temp\\gporeport.html

# Kiểm tra phân giải DNS & xác thực kênh kết nối Domain
nltest /sc_verify:yourdomain.local`,
        modelAnswerEn:
          "Active Directory applies GPOs in LSDOU order: Local, Site, Domain, and then Organizational Units from parent to child, where the last applied policy wins on conflict—unless an administrator sets Enforced, which overrides Block Inheritance. When a workstation doesn't receive a GPO, I first verify DNS and domain connectivity, run `gpupdate /force`, and generate an HTML report with `gpresult /h` to check whether the GPO is applied, filtered out by Security Filtering or WMI, or overridden by another policy. I also verify that Domain Computers has Read permission on the GPO and check the GroupPolicy Operational log in Event Viewer.",
        modelAnswerVi:
          "Active Directory áp dụng GPO theo thứ tự LSDOU: Local, Site, Domain, rồi đến Organizational Unit từ OU cha đến OU con, trong đó chính sách áp sau cùng sẽ thắng khi có xung đột — trừ khi quản trị viên bật Enforced để ghi đè Block Inheritance. Khi máy trạm không nhận GPO, tôi kiểm tra DNS và kết nối domain trước, chạy `gpupdate /force`, rồi xuất báo cáo HTML bằng `gpresult /h` để xem GPO đã áp chưa, có bị Security Filtering/WMI chặn hay bị GPO khác ghi đè không. Tôi cũng kiểm tra quyền Read của Domain Computers trên GPO và xem GroupPolicy Operational log trong Event Viewer.",
        confidenceCheck: {
          questionEn: "Quick check: If a Domain-level GPO sets password length to 12 and a child OU GPO sets it to 8 (with no Enforced flag), which setting normally wins?",
          questionVi: "Kiểm tra nhanh: Nếu GPO ở mức Domain đặt độ dài mật khẩu là 12 còn GPO ở OU con đặt là 8 (không bật Enforced), thông thường cấu hình nào thắng? (Lưu ý đặc biệt với Password Policy!)",
          quickAnswerVi: "Bẫy hay gặp! Với hầu hết GPO thông thường thì OU con thắng, NHƯNG riêng Default Domain Password Policy chỉ áp ở mức Domain (trừ khi dùng Fine-Grained Password Policy - PSO). Nói được chi tiết này trong phỏng vấn sẽ ghi điểm rất cao!",
        },
      },
    },
    {
      id: "m365-l2-mdaemon-cutover",
      topic: "m365-ad",
      level: 2,
      round: "Junior–Mid System & Network",
      tags: ["MDaemon", "Exchange Online", "IMAP Migration", "DNS MX/SPF/DKIM"],
      questionEn:
        "You migrated 400+ mailboxes from MDaemon to Exchange Online with minimal downtime. Walk me through your migration phases, how you synced historical mail, and how you handled DNS records (MX, SPF, DKIM, DMARC, Autodiscover) during cutover.",
      questionVi:
        "Bạn đã migrate hơn 400 mailbox từ MDaemon sang Exchange Online với downtime tối thiểu. Hãy trình bày các giai đoạn migration, cách đồng bộ email cũ và cách bạn xử lý các bản ghi DNS (MX, SPF, DKIM, DMARC, Autodiscover) khi cutover.",
      hints: [
        "Pre-staging / IMAP batch migration (or 3rd-party tool)",
        "Lower DNS TTL 48h prior to cutover",
        "Pilot group → department batches → delta sync",
        "MX, Autodiscover, SPF, DKIM, DMARC validation",
      ],
      expectedKeywords: [
        { label: "Pre-migration audit, pilot & TTL lowering", terms: ["ttl", "pilot", "audit", "inventory", "plan", "batch", "nhóm thử nghiệm"] },
        { label: "IMAP / batch pre-stage & delta sync", terms: ["imap", "delta", "pre-stage", "sync", "batch", "bittitan", "migrationwiz", "đồng bộ"] },
        { label: "DNS cutover: MX & Autodiscover", terms: ["mx", "autodiscover", "dns", "cname", "cutover"] },
        { label: "Email auth: SPF, DKIM, DMARC & post-checks", terms: ["spf", "dkim", "dmarc", "mail flow", "spam", "calendar", "contact", "outlook"] },
      ],
      mentor: {
        coreConceptVi:
          "Migrate từ MDaemon (một mail server on-premises không phải Exchange) sang Exchange Online cho 400+ user đòi hỏi chiến lược 'Pre-stage + Delta Sync' để người dùng không bị gián đoạn làm việc. Vì IMAP migration gốc của Microsoft chỉ chuyển email (không chuyển Calendar/Contacts), kỹ sư cần có kế hoạch xuất/nhập PST hoặc dùng công cụ migration chuyên dụng nếu cần giữ lịch và danh bạ, đồng thời hạ DNS TTL trước 48 giờ để cutover gọn vào cuối tuần.",
        enterpriseWhyVi:
          "Đây là câu hỏi trọng tâm lấy trực tiếp từ CV của Thành! Nhà tuyển dụng muốn kiểm chứng bạn thực sự làm dự án này bằng cách hỏi chi tiết kỹ thuật: xử lý TTL, ngăn mất mail trong giai đoạn giao thời (split/dual delivery hoặc delta sync sau khi trỏ MX), và tránh mail gửi đi bị rơi vào Spam nhờ SPF/DKIM/DMARC.",
        stepsVi: [
          "1. Khảo sát & chuẩn bị: Kiểm kê dung lượng 400+ mailbox, distribution lists, aliases, mailbox >50GB (cấp license Plan 2/Archive), và hạ TTL các bản ghi MX/Autodiscover/TXT xuống 300s trước 48 giờ.",
          "2. Provision & Pre-stage: Tạo/sync user qua Entra Connect, gán license M365, chạy IMAP Migration Batch (theo đợt 50–80 mailbox để tránh throttling) đồng bộ trước toàn bộ thư cũ từ MDaemon.",
          "3. Pilot & Communication: Thử nghiệm trước với nhóm IT/key users, gửi hướng dẫn cấu hình lại Outlook/mobile profile.",
          "4. Cutover cuối tuần: Đổi MX trỏ về Exchange Online (`*.mail.protection.outlook.com`), cập nhật Autodiscover CNAME, cập nhật SPF (`include:spf.protection.outlook.com`), bật DKIM và kiểm tra DMARC.",
          "5. Final Delta Sync & Hypercare: Sau khi mail mới đã chảy vào Exchange Online, chạy 1 lần Delta Sync cuối cùng từ MDaemon để gom nốt thư đến trong lúc DNS đang propagate, rồi trực hỗ trợ người dùng sáng thứ Hai.",
        ],
        commands: `# Kết nối Exchange Online PowerShell để giám sát Migration Batch
Connect-ExchangeOnline
Get-MigrationBatch | Format-Table Identity, Status, TotalCount, SyncedCount, FailedCount
Get-MigrationUserStatistics -Identity user@company.com -IncludeReport | Select Status, SyncedItemCount, BytesTransferred

# Kiểm tra DNS sau cutover (Windows / Linux)
nslookup -type=MX company.com 8.8.8.8
nslookup -type=TXT company.com 8.8.8.8
nslookup -type=CNAME autodiscover.company.com 8.8.8.8`,
        modelAnswerEn:
          "For our 400+ mailbox migration from MDaemon to Exchange Online, I broke the project into four controlled phases. First, during assessment and preparation, we audited mailbox sizes, aliases, and shared accounts, provisioned identities via Entra ID Connect, and lowered DNS TTL to 300 seconds 48 hours ahead. Second, we ran a pilot group and pre-staged historical emails in batches of 50 to 80 mailboxes over IMAP to avoid throttling while users stayed active on MDaemon. Third, over a scheduled weekend cutover, we switched MX and Autodiscover records to Exchange Online and configured SPF, DKIM, and DMARC so outbound mail wouldn't fail authentication. Finally, we executed a final delta sync to capture any last-minute messages during DNS propagation and ran Monday morning hypercare for Outlook profiles and mobile devices.",
        modelAnswerVi:
          "Với dự án migrate hơn 400 mailbox từ MDaemon lên Exchange Online, tôi chia thành 4 giai đoạn có kiểm soát. Đầu tiên ở bước khảo sát và chuẩn bị, nhóm kiểm kê dung lượng mailbox, alias, tài khoản dùng chung, đồng bộ định danh qua Entra ID Connect và hạ DNS TTL xuống 300 giây trước 48 giờ. Thứ hai, tôi triển khai nhóm pilot và đồng bộ trước dữ liệu email cũ theo từng lô 50–80 hộp thư qua IMAP để tránh throttling trong khi nhân viên vẫn làm việc bình thường trên MDaemon. Thứ ba, vào cuối tuần cutover, chúng tôi chuyển bản ghi MX, Autodiscover sang Exchange Online và cấu hình chuẩn SPF, DKIM, DMARC để mail gửi ra không bị đánh dấu spam. Cuối cùng, tôi chạy delta sync đợt chốt để gom nốt thư đến trong lúc DNS cập nhật và trực hỗ trợ người dùng vào sáng thứ Hai.",
        confidenceCheck: {
          questionEn: "Quick check: Why do we lower the MX record TTL to 300 seconds 24–48 hours BEFORE cutover instead of right at cutover time?",
          questionVi: "Kiểm tra nhanh: Tại sao ta cần hạ TTL của bản ghi MX xuống 300 giây trước 24–48 giờ thay vì đợi đến sát giờ cutover mới đổi?",
          quickAnswerVi: "Vì các DNS resolver trên Internet vẫn cache TTL cũ (ví dụ 3600s hoặc 86400s). Hạ TTL trước giúp cache cũ hết hạn sạch, nhờ đó khi đổi MX sang Exchange Online thì lưu lượng mail chuyển hướng gần như tức thì trong vòng 5 phút.",
        },
      },
    },
    {
      id: "m365-l2-aad-sync-error",
      topic: "m365-ad",
      level: 2,
      round: "Junior–Mid System & Network",
      tags: ["Entra Connect", "Soft Match", "Hard Match", "ImmutableID"],
      questionEn:
        "During Hybrid Identity sync with Microsoft Entra Connect, a newly created on-premises AD user fails to merge with an existing cloud-only Microsoft 365 account, throwing a duplicate `UserPrincipalName` or `proxyAddresses` conflict. How do you diagnose and resolve it safely?",
      questionVi:
        "Trong quá trình đồng bộ Hybrid Identity bằng Microsoft Entra Connect, một tài khoản AD nội bộ mới tạo không khớp được với tài khoản M365 cloud có sẵn và báo lỗi trùng `UserPrincipalName` hoặc `proxyAddresses`. Bạn chẩn đoán và xử lý an toàn như thế nào?",
      hints: [
        "Synchronization Service Manager / Entra Connect Health",
        "SMTP Soft-match vs ImmutableID (ObjectGUID) Hard-match",
        "Check Deleted Users (Recycle Bin) for conflicting proxyAddresses",
        "Never delete active cloud mailbox blindly",
      ],
      expectedKeywords: [
        { label: "Diagnose error in Sync Service Manager / Health", terms: ["sync service", "miisclient", "health", "event", "duplicate", "conflict", "trùng"] },
        { label: "Soft-match via primary SMTP/UPN", terms: ["soft match", "soft-match", "smtp", "proxyaddresses", "upn"] },
        { label: "Hard-match via ObjectGUID / SourceAnchor / ImmutableID", terms: ["hard match", "hard-match", "immutableid", "objectguid", "sourceanchor", "base64"] },
        { label: "Check Entra Deleted Users / Recycle Bin safely", terms: ["deleted", "recycle", "purge", "backup", "mailbox", "an toàn", "safe"] },
      ],
      mentor: {
        coreConceptVi:
          "Lỗi trùng UPN/proxyAddresses cực kỳ phổ biến khi chuyển từ cloud-only sang Hybrid AD. Entra Connect liên kết tài khoản nội bộ và cloud bằng 2 cơ chế: Soft-Match (khớp theo UPN hoặc địa chỉ `SMTP:` chính) và Hard-Match (khớp chính xác `ImmutableID` trên cloud với chuỗi Base64 của `ObjectGUID` / `mS-DS-ConsistencyGuid` ở AD nội bộ). Lưu ý: tài khoản nằm trong Entra Deleted Users (30 ngày) cũng vẫn giữ địa chỉ SMTP gây xung đột!",
        enterpriseWhyVi:
          "Nếu xử lý ẩu bằng cách xóa nhầm cloud user đang có mailbox/OneDrive, bạn có thể gây mất dữ liệu người dùng. Biết cách Hard-Match chuẩn xác giúp nối lại tài khoản mượt mà mà giữ nguyên 100% hộp thư và dữ liệu M365.",
        stepsVi: [
          "1. Mở `Synchronization Service Manager` (hoặc Entra Connect Health) xem lỗi chi tiết: `AttributeValueMustBeUnique` trên thuộc tính nào (`UserPrincipalName` hay `proxyAddresses`).",
          "2. Tìm đối tượng đang giữ giá trị trùng trên cloud (kể cả trong Deleted Users / Shared Mailbox / Mail Contact).",
          "3. Đảm bảo giá trị `mail`, `UserPrincipalName`, `proxyAddresses` (`SMTP:user@domain.com`) ở AD khớp chính xác với tài khoản cloud đích.",
          "4. Nếu Soft-Match không ăn (ví dụ tài khoản cloud đã từng có ImmutableID cũ hoặc có role Admin), thực hiện Hard-Match: lấy `ObjectGUID` từ AD đổi sang Base64 và gán vào `OnPremisesImmutableId` trên cloud qua Microsoft Graph PowerShell, sau đó chạy Delta Sync.",
        ],
        commands: `# 1. Lấy ImmutableID từ AD On-Premises
$guid = (Get-ADUser -Identity "thanh.nv").ObjectGUID
$immutableId = [System.Convert]::ToBase64String($guid.ToByteArray())
Write-Output $immutableId

# 2. Gán Hard-Match lên Entra ID bằng Microsoft Graph PowerShell
Connect-MgGraph -Scopes "User.ReadWrite.All"
Update-MgUser -UserId "thanh.nv@company.com" -OnPremisesImmutableId $immutableId

# 3. Ép đồng bộ lại trên Entra Connect Server
Start-ADSyncSyncCycle -PolicyType Delta`,
        modelAnswerEn:
          "First, I inspect the exact conflict in Synchronization Service Manager or Entra Connect Health to see whether `UserPrincipalName` or `proxyAddresses` is colliding, and I check both active objects and the Entra ID Deleted Users recycle bin—since soft-deleted accounts still hold proxy addresses. I never delete the active cloud mailbox. If the on-prem and cloud accounts represent the same employee, I align the primary `SMTP:` proxyAddress and UPN for a soft-match. If soft-match fails—for example due to a stale ImmutableID or privileged role—I perform a hard-match by converting the on-prem AD `ObjectGUID` to Base64, assigning it to the cloud user's `OnPremisesImmutableId` via Microsoft Graph PowerShell, and running a delta sync to verify clean linkage.",
        modelAnswerVi:
          "Trước tiên, tôi kiểm tra lỗi chính xác trong Synchronization Service Manager hoặc Entra Connect Health để xem thuộc tính nào bị trùng (`UserPrincipalName` hay `proxyAddresses`), đồng thời kiểm tra cả các đối tượng đang hoạt động lẫn thùng rác Deleted Users trên Entra ID vì tài khoản vừa xóa vẫn giữ địa chỉ SMTP. Tôi tuyệt đối không xóa hộp thư cloud đang dùng. Nếu hai tài khoản là của cùng một nhân viên, tôi chuẩn hóa `SMTP:` chính và UPN để chạy soft-match. Nếu soft-match không được — chẳng hạn do còn ImmutableID cũ hoặc user có quyền Admin — tôi làm hard-match bằng cách chuyển `ObjectGUID` từ AD sang Base64, cập nhật vào `OnPremisesImmutableId` qua Microsoft Graph PowerShell rồi chạy delta sync để xác nhận đã khớp sạch sẽ.",
        confidenceCheck: {
          questionEn: "Quick check: What hidden place in Microsoft Entra ID often causes a duplicate email address error even when you can't see the user in the active list?",
          questionVi: "Kiểm tra nhanh: Nơi ẩn nào trong Microsoft Entra ID hay gây lỗi trùng địa chỉ email dù bạn không thấy user đó trong danh sách đang hoạt động?",
          quickAnswerVi: "Thùng rác Entra ID Deleted Users (giữ tài khoản 30 ngày) hoặc một Shared Mailbox / Mail Contact / Distribution Group cũ vẫn còn gắn địa chỉ SMTP đó.",
        },
      },
    },
    {
      id: "m365-l3-intune-ca-architecture",
      topic: "m365-ad",
      level: 3,
      round: "Senior Multi-site Architecture",
      tags: ["Microsoft Intune", "Conditional Access", "Zero Trust", "Hybrid Join"],
      questionEn:
        "After completing a 400-user Microsoft 365 migration across multiple branches, management wants to stop employees from downloading company emails on unmanaged personal laptops while keeping daily productivity smooth. How would you architect Microsoft Intune, Entra Hybrid Join, and Conditional Access?",
      questionVi:
        "Sau khi hoàn tất migrate 400 user lên Microsoft 365 ở nhiều chi nhánh, ban lãnh đạo muốn ngăn nhân viên tải email công ty về laptop cá nhân không được quản lý nhưng vẫn đảm bảo công việc trôi chảy. Bạn sẽ thiết kế kiến trúc Microsoft Intune, Entra Hybrid Join và Conditional Access như thế nào?",
      hints: [
        "Hybrid Entra Join + GPO auto-enrollment into Intune",
        "Intune Compliance Policies (BitLocker, OS version, AV)",
        "Conditional Access: Require compliant device + MFA + Report-Only rollout",
        "MAM / App Protection Policies for BYOD mobile + Break-glass account",
      ],
      expectedKeywords: [
        { label: "Hybrid Entra Join / Intune auto-enrollment", terms: ["hybrid", "intune", "enroll", "gpo", "autopilot", "mdm"] },
        { label: "Device Compliance Policy (BitLocker/AV/OS)", terms: ["compliance", "bitlocker", "kaspersky", "defender", "encrypt", "tuân thủ"] },
        { label: "Conditional Access + Report-Only + Break-glass", terms: ["conditional access", "report-only", "break-glass", "emergency", "mfa", "exclude"] },
        { label: "BYOD / App Protection (MAM) / Web-only fallback", terms: ["mam", "app protection", "byod", "mobile", "browser", "web", "session", "download"] },
      ],
      mentor: {
        coreConceptVi:
          "Đây là bài toán thiết kế Zero Trust thực thụ với bộ ba: Entra Hybrid Join + Microsoft Intune (MDM/MAM) + Conditional Access (CA). Mục tiêu là phân biệt được máy công ty đạt chuẩn (Compliant) với máy cá nhân chưa quản lý (Unmanaged), từ đó chặn tải file/sync Outlook trên máy lạ nhưng vẫn tránh tự khóa chính mình (lockout) nhờ tài khoản Break-Glass và giai đoạn chạy Report-Only.",
        enterpriseWhyVi:
          "Nhiều doanh nghiệp sau khi lên M365 bị rò rỉ dữ liệu vì nhân viên đăng nhập Outlook/OneDrive ở máy nhà. Kiến trúc chuẩn Intune + CA thể hiện tư duy cấp Senior của một System & Network Engineer.",
        stepsVi: [
          "1. Chuẩn bị tài khoản Break-Glass (2 tài khoản Global Admin cloud-only, mật khẩu dài, FIDO2/hardware key, luôn nằm trong danh sách Exclude của mọi Conditional Access policy).",
          "2. Cấu hình Entra Hybrid Join qua Entra Connect và bật GPO `Enable automatic MDM enrollment using default Entra ID credentials` để toàn bộ 400 máy Windows gia nhập Intune tự động mà không phải đi cài tay ở từng chi nhánh.",
          "3. Tạo Intune Compliance Policy (yêu cầu BitLocker, Firewall bật, Windows update ngưỡng tối thiểu, trạng thái Antivirus/Kaspersky khỏe) và chờ đạt >95% thiết bị Compliant.",
          "4. Với điện thoại cá nhân (BYOD), áp dụng Intune App Protection Policy (MAM) cho Outlook/Teams Mobile (chặn copy-paste/lưu file ra ngoài, yêu cầu PIN/FaceID) thay vì ép enroll MDM toàn máy.",
          "5. Tạo Conditional Access Policy yêu cầu MFA + `Require device to be marked as compliant` (hoặc chặn tải file qua `Use app enforced restrictions` trên OWA nếu truy cập từ trình duyệt máy lạ). Luôn bật `Report-Only` 1–2 tuần, soi Sign-in Logs rồi mới enforce theo từng nhóm chi nhánh.",
        ],
        commands: `# Kiểm tra trạng thái Hybrid Join & MDM Enrollment trên máy trạm Windows
dsregcmd /status
# Các dòng quan trọng cần thấy = YES:
#   AzureAdJoined : YES
#   DomainJoined  : YES
#   TenantName    : <YourTenant>
#   MDMUrl        : https://enrollment.manage.microsoft.com/...

# Kiểm tra GPO auto-enroll (Computer Configuration > Policies > Admin Templates > Windows Components > MDM)`,
        modelAnswerEn:
          "I would roll this out in phased Zero-Trust stages so we strengthen security without locking out staff. First, I establish two cloud-only break-glass Global Admin accounts excluded from all Conditional Access policies. Second, I enable Entra Hybrid Join via Entra Connect and push a GPO for automatic Intune MDM enrollment across all branches, verifying enrollment with `dsregcmd /status`. Third, I define Intune Compliance Policies—checking BitLocker, OS patch baseline, firewall, and healthy endpoint security—and monitor until corporate laptops reach compliance. Fourth, for mobile BYOD, I use Intune App Protection Policies (MAM) to containerize corporate mail without invading personal data. Finally, I configure Conditional Access requiring MFA and a compliant device for desktop apps, while restricting unmanaged browser sessions to web-only with downloads blocked—always starting in Report-Only mode for two weeks before phased enforcement.",
        modelAnswerVi:
          "Tôi sẽ triển khai theo lộ trình Zero Trust phân giai đoạn để siết chặt bảo mật mà không làm gián đoạn nhân viên. Đầu tiên, tôi tạo 2 tài khoản break-glass Global Admin dạng cloud-only và loại trừ khỏi toàn bộ Conditional Access. Thứ hai, tôi bật Entra Hybrid Join trên Entra Connect và đẩy GPO tự động enroll Intune MDM xuống toàn bộ các chi nhánh, kiểm chứng bằng `dsregcmd /status`. Thứ ba, tôi thiết lập Intune Compliance Policy kiểm tra BitLocker, bản vá hệ điều hành, tường lửa và trạng thái endpoint security, theo dõi đến khi máy công ty đạt chuẩn. Thứ tư, với điện thoại cá nhân BYOD, tôi dùng Intune App Protection Policy (MAM) để cô lập dữ liệu mail công ty mà không can thiệp dữ liệu riêng tư. Cuối cùng, tôi áp Conditional Access yêu cầu MFA + thiết bị Compliant cho app desktop, còn trình duyệt máy lạ chỉ cho xem web và chặn tải file — luôn chạy Report-Only 2 tuần trước khi bật bắt buộc theo từng nhóm.",
        confidenceCheck: {
          questionEn: "Quick check: What command do you run on a Windows PC to confirm it is Hybrid Entra Joined and enrolled in Intune?",
          questionVi: "Kiểm tra nhanh: Bạn chạy câu lệnh nào trên máy Windows để xác nhận máy đã Hybrid Entra Joined và enroll vào Intune thành công?",
          quickAnswerVi: "`dsregcmd /status` — kiểm tra `AzureAdJoined: YES`, `DomainJoined: YES`, và có `MDMUrl` của Microsoft Intune.",
        },
      },
    },
    {
      id: "m365-l4-crisis-mail-sync",
      topic: "m365-ad",
      level: 4,
      round: "High-Pressure Incident Escalation",
      tags: ["P1 Incident", "Exchange Online", "Entra Sync Outage", "Executive Comms"],
      questionEn:
        "Monday 8:30 AM right after your company's mail migration, 3 branches report users are getting locked out of M365 and outbound emails to key clients are bouncing with 550 5.7.x errors. Management is calling every 10 minutes. How do you triage, stabilize, and communicate over the first 60 minutes?",
      questionVi:
        "8h30 sáng thứ Hai ngay sau đợt migration email, 3 chi nhánh báo nhân viên bị khóa đăng nhập M365 và email gửi cho khách hàng lớn bị trả lại với lỗi 550 5.7.x. Ban lãnh đạo gọi điện thúc giục mỗi 10 phút. Bạn sẽ phân loại sự cố (triage), ổn định hệ thống và giao tiếp trong 60 phút đầu tiên như thế nào?",
      hints: [
        "Parallelize: assign comms owner vs technical triage",
        "Check Entra Sign-in Logs + AD lockout + Entra Connect sync errors",
        "Check Exchange Message Trace + SPF/DKIM/DMARC/connector/IP block",
        "Fix-forward vs rollback decision + 15-minute ETA updates",
      ],
      expectedKeywords: [
        { label: "Incident command & stakeholder cadence", terms: ["comm", "management", "update", "status", "incident", "báo cáo", "lãnh đạo", "15"] },
        { label: "Isolate M365 auth/lockout root cause", terms: ["sign-in log", "lockout", "entra", "conditional access", "password", "smart lockout", "dc", "sync"] },
        { label: "Diagnose 550 5.7.x mail bounce (Message Trace / SPF / DKIM / block)", terms: ["550", "message trace", "spf", "dkim", "dmarc", "bounce", "ndr", "connector", "outbound", "spam"] },
        { label: "Stabilization, verification & postmortem", terms: ["fix", "rollback", "verify", "test", "postmortem", "rca", "root cause"] },
      ],
      mentor: {
        coreConceptVi:
          "Trong sự cố P1 đồng thời hai triệu chứng (khóa đăng nhập + lỗi mail 550 5.7.x), kỹ sư cấp Senior/Lead phải vừa giữ bình tĩnh điều phối thông tin (tránh để sếp gọi liên tục làm đứt mạch xử lý) vừa chia 2 luồng kỹ thuật song song: Luồng 1 soi Identity/Lockout trên Entra Sign-in Logs & AD Event 4740; Luồng 2 soi Mail Flow bằng Exchange Message Trace & NDR code (`550 5.7.501` spam block, `550 5.7.1` SPF/DMARC/policy fail, hay `550 5.7.515` auth fail).",
        enterpriseWhyVi:
          "Ở môi trường doanh nghiệp đa chi nhánh như VNTT, kỹ năng xử lý khủng hoảng dưới áp lực cao là yếu tố tách biệt kỹ sư vận hành bình thường với Senior Engineer có thể gánh hệ thống production.",
        stepsVi: [
          "1. Phút 0–5 (Kiểm soát khủng hoảng): Xác nhận sự cố P1, gửi thông báo đầu tiên cho lãnh đạo & trưởng 3 chi nhánh ('Đã tiếp nhận, đang khoanh vùng 2 lỗi đăng nhập & gửi mail, sẽ cập nhật tiếp sau 15 phút'). Nếu có đồng đội, phân công 1 người lo log-in/AD, 1 người lo Exchange Mail Flow.",
          "2. Phút 5–20 (Khoanh vùng Lockout): Soi Entra ID Sign-in Logs và AD Event ID 4740 xem nguyên nhân từ Smart Lockout / password cũ còn lưu trên Outlook/mobile (ActiveSync/IMAP) / hay sai Conditional Access / Trusted IP của 3 chi nhánh (NAT IP mới chưa whitelist!).",
          "3. Phút 5–20 (Khoanh vùng 550 5.7.x): Đọc chính xác mã mở rộng trong NDR & chạy Message Trace trên Exchange Admin Center. Các nguyên nhân phổ biến sau migration: bản ghi SPF quá giới hạn 10 DNS lookup (`permerror`), quên bật DKIM, outbound spam policy khóa user gửi hàng loạt, hoặc chưa cập nhật outbound connector/DMARC.",
          "4. Phút 20–45 (Ổn định nhanh - Fix-forward): Sửa ngay bản ghi SPF/DKIM/Trusted Locations, unblock tài khoản trong Microsoft Defender Restricted Entities nếu bị khóa nhầm, mở khóa AD lockout và hướng dẫn user xóa Credential Manager cũ. Quyết định fix-forward thay vì rollback MX vì DNS propagation sẽ làm tình hình rối hơn.",
          "5. Phút 45–60 (Xác minh & Báo cáo): Gửi test mail đến Gmail/domain khách hàng, xác nhận user 3 chi nhánh đăng nhập ổn, gửi báo cáo 'Service Restored' và hẹn báo cáo RCA + hành động phòng ngừa trong 24 giờ.",
        ],
        commands: `# Kiểm tra nhanh Message Trace & mã lỗi 550 trên Exchange Online
Get-MessageTrace -StartDate (Get-Date).AddHours(-2) -EndDate (Get-Date) -Status Failed |
  Select Received, SenderAddress, RecipientAddress, Status, Subject

# Kiểm tra tài khoản bị chặn gửi mail (Restricted Users) & mở khóa trong Defender/EXO
Get-BlockedSenderAddress

# Kiểm tra nguồn gây khóa tài khoản AD nội bộ (Event ID 4740 trên PDC Emulator)
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4740} -MaxEvents 10 |
  Format-List TimeCreated, Message`,
        modelAnswerEn:
          "In the first five minutes, I establish incident control: I send a brief status update to management acknowledging the P1 impact and committing to 15-minute updates so the engineering team can focus without constant interruptions. I then split triage into two parallel tracks. For the lockouts across the three branches, I inspect Entra ID Sign-in Logs and AD Event ID 4740 on the PDC Emulator—post-migration lockouts are often caused by cached legacy passwords on mobile/Outlook clients, missing branch public NAT IPs in Conditional Access Named Locations, or Entra Smart Lockout. In parallel, for the 550 5.7.x bounces, I examine the exact extended NDR code and Exchange Message Trace to check for SPF lookup errors (>10 lookups), unenabled DKIM, DMARC misalignment, or Defender's Restricted Users block. Because rolling back MX mid-morning creates split-brain mail delivery, I fix forward—correcting DNS/Named Locations and unblocking affected users—verify end-to-end mail flow to external domains, confirm recovery with branch leads, and deliver a formal RCA within 24 hours.",
        modelAnswerVi:
          "Trong 5 phút đầu tiên, tôi thiết lập quyền kiểm soát sự cố: gửi thông báo ngắn gọn tới ban lãnh đạo xác nhận mức độ P1 và cam kết cập nhật mỗi 15 phút để đội kỹ thuật tập trung xử lý mà không bị gián đoạn liên tục. Sau đó tôi tách thành hai luồng khoanh vùng song song. Với lỗi khóa tài khoản ở 3 chi nhánh, tôi kiểm tra Entra ID Sign-in Logs và AD Event ID 4740 trên PDC Emulator — lỗi này sau migration thường do mật khẩu cũ còn lưu trên Outlook/điện thoại, thiếu IP NAT công cộng của chi nhánh trong Conditional Access Named Locations, hoặc kích hoạt Smart Lockout. Song song đó, với lỗi trả mail 550 5.7.x, tôi đọc chính xác mã NDR mở rộng và chạy Message Trace để kiểm tra lỗi SPF vượt quá 10 DNS lookup, chưa bật DKIM, sai DMARC hoặc tài khoản bị liệt vào Restricted Users. Vì rollback MX giữa buổi sáng sẽ gây phân mảnh đường đi email, tôi chọn fix-forward — sửa DNS/Named Locations và gỡ chặn user — kiểm tra lại luồng mail ra ngoài, xác nhận với các chi nhánh rồi gửi báo cáo RCA trong vòng 24 giờ.",
        confidenceCheck: {
          questionEn: "Quick check: What is the maximum number of DNS lookups allowed in an SPF TXT record before receiving servers reject it with PermError?",
          questionVi: "Kiểm tra nhanh: Giới hạn tối đa số lần DNS lookup trong một bản ghi SPF TXT là bao nhiêu trước khi server nhận báo lỗi PermError?",
          quickAnswerVi: "Tối đa 10 DNS lookups (tính cả các lệnh `include:`, `a`, `mx`, `ptr`, `redirect`). Nếu có nhiều dịch vụ gửi mail quá 10 lookup, phải dọn bớt hoặc dùng SPF flattening.",
        },
      },
    },

    // =========================================================================
    // 2. NETWORK & FIREWALL (network-firewall)
    // =========================================================================
    {
      id: "net-l1-vlan-trunk",
      topic: "network-firewall",
      level: 1,
      round: "HR & Technical Screen",
      tags: ["VLAN", "802.1Q", "Access vs Trunk", "Inter-VLAN Routing"],
      questionEn:
        "Explain the difference between an Access port and a Trunk port in a switched enterprise network (Cisco, Aruba, or Ruijie), and how devices in different VLANs communicate with each other.",
      questionVi:
        "Hãy giải thích sự khác nhau giữa cổng Access và cổng Trunk trong mạng switch doanh nghiệp (Cisco, Aruba, hoặc Ruijie), và cách các thiết bị ở các VLAN khác nhau giao tiếp với nhau.",
      hints: [
        "Access = single VLAN (untagged end devices)",
        "Trunk = multiple VLANs with 802.1Q tag (switch-to-switch / AP / firewall)",
        "Native VLAN mismatch risk",
        "Inter-VLAN Routing via L3 Switch SVI or Firewall/Router sub-interface",
      ],
      expectedKeywords: [
        { label: "Access port carries single untagged VLAN", terms: ["access", "single", "untagged", "end device", "pc", "một vlan", "1 vlan"] },
        { label: "Trunk port carries multiple VLANs via 802.1Q tag", terms: ["trunk", "802.1q", "tag", "multiple", "nhiều vlan", "switch", "ap", "uplink"] },
        { label: "Native VLAN concept", terms: ["native", "untagged", "mismatch", "vlan 1"] },
        { label: "Inter-VLAN routing (L3 Switch SVI / Router / FortiGate)", terms: ["inter-vlan", "layer 3", "l3", "svi", "router", "sub-interface", "fortigate", "gateway", "routing"] },
      ],
      mentor: {
        coreConceptVi:
          "Trong mạng switch doanh nghiệp: cổng **Access** chỉ thuộc 1 VLAN duy nhất và truyền frame không gắn thẻ (untagged), dùng nối đến thiết bị đầu cuối (PC, máy in, camera). Cổng **Trunk** cho phép truyền nhiều VLAN trên cùng một dây cáp bằng chuẩn **IEEE 802.1Q** (gắn 4-byte VLAN tag vào Ethernet header), dùng nối Switch–Switch, Switch–Firewall (FortiGate), hoặc Switch–Access Point nhiều SSID. Lưu ý Native VLAN (mặc định VLAN 1) không gắn tag trên trunk và phải khớp cả hai đầu.",
        enterpriseWhyVi:
          "Khi vận hành đa thiết bị (Cisco, Aruba, Ruijie) như Thành đã làm, nhớ khác biệt thuật ngữ là điểm cộng lớn: Cisco/Ruijie gọi là `switchport mode access / trunk`, còn Aruba OS-Switch truyền thống gọi là `untagged` và `tagged` VLAN trên port! Muốn các VLAN nói chuyện với nhau phải qua định tuyến Layer 3 (SVI trên Core L3 Switch hoặc Router-on-a-Stick / VLAN sub-interface trên FortiGate để kiểm soát policy bảo mật).",
        stepsVi: [
          "1. Chia VLAN rõ ràng theo chức năng (ví dụ: VLAN 10 Corp, VLAN 20 Voice, VLAN 30 Server, VLAN 40 Guest, VLAN 99 Management).",
          "2. Cấu hình cổng xuống PC là Access; cổng nối uplink giữa Switch/FortiGate/AP là Trunk và chỉ allow những VLAN cần thiết (không mở `all` bừa bãi).",
          "3. Tạo Default Gateway cho từng VLAN bằng SVI (`interface vlan X`) trên L3 Switch hoặc VLAN interface trên FortiGate.",
          "4. Bật `ip routing` (nếu dùng L3 Switch) hoặc tạo Firewall Policy cho phép/chặn traffic giữa các VLAN (ví dụ chặn Guest truy cập Server VLAN).",
        ],
        commands: `# Cisco / Ruijie CLI (Access & Trunk)
interface GigabitEthernet0/1
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast

interface GigabitEthernet0/24
 switchport trunk encapsulation dot1q
 switchport mode trunk
 switchport trunk allowed vlan 10,20,30,99

# Aruba OS-Switch tương đương
vlan 10 untagged 1
vlan 10,20,30,99 tagged 24`,
        modelAnswerEn:
          "An Access port belongs to a single VLAN and sends untagged frames to end devices like workstations, printers, or IP cameras. A Trunk port carries traffic for multiple VLANs over a single physical link—such as switch-to-switch uplinks, AP uplinks, or firewall links—by inserting an 802.1Q VLAN tag into each frame, with one untagged Native VLAN that must match on both ends. Across multi-vendor environments, Cisco and Ruijie configure this with `access/trunk` commands, while classic Aruba switches use `untagged/tagged` port membership. Because VLANs separate Layer 2 broadcast domains, inter-VLAN communication requires a Layer 3 device—either Switch Virtual Interfaces (SVIs) on a Layer 3 core switch for high-speed routing, or VLAN sub-interfaces on a FortiGate firewall when we need granular security policies between segments.",
        modelAnswerVi:
          "Cổng Access thuộc về một VLAN duy nhất và truyền các frame không gắn thẻ (untagged) tới thiết bị đầu cuối như máy tính, máy in hay camera IP. Cổng Trunk truyền lưu lượng của nhiều VLAN trên cùng một liên kết vật lý — ví dụ đường uplink giữa các switch, tới Access Point hay firewall — bằng cách chèn thẻ 802.1Q vào mỗi frame, kèm một Native VLAN không gắn thẻ phải khớp nhau ở cả hai đầu. Trong môi trường đa hãng, Cisco và Ruijie cấu hình bằng `access/trunk`, còn switch Aruba đời trước dùng `untagged/tagged`. Vì VLAN tách biệt miền broadcast ở Layer 2, giao tiếp giữa các VLAN cần thiết bị Layer 3 — dùng SVI trên core switch L3 để định tuyến tốc độ cao, hoặc dùng VLAN sub-interface trên tường lửa FortiGate khi cần áp policy kiểm soát bảo mật chặt chẽ giữa các phân vùng.",
        confidenceCheck: {
          questionEn: "Quick check: Why is it a best practice to put a firewall (like FortiGate) between the Guest Wi-Fi VLAN and the Internal Server VLAN instead of just routing them on a Layer 3 switch?",
          questionVi: "Kiểm tra nhanh: Tại sao nên để tường lửa (như FortiGate) định tuyến giữa VLAN Guest Wi-Fi và VLAN Server nội bộ thay vì chỉ route đơn thuần trên Layer 3 Switch?",
          quickAnswerVi: "Vì Firewall kiểm soát stateful inspection, áp được policy chặn hoàn toàn Guest truy cập LAN/Server (chỉ cho đi Internet), bật IPS/Web Filter và ghi log rõ ràng hơn nhiều so với ACL tĩnh trên L3 Switch.",
        },
      },
    },
    {
      id: "net-l1-fortigate-policy",
      topic: "network-firewall",
      level: 1,
      round: "HR & Technical Screen",
      tags: ["FortiGate", "Firewall Policy", "NAT", "Implicit Deny"],
      questionEn:
        "How does a FortiGate firewall evaluate firewall policies for incoming traffic, and what happens if a packet doesn't match any explicit rule? Also, when do you enable NAT on a policy?",
      questionVi:
        "Tường lửa FortiGate đánh giá các Firewall Policy cho lưu lượng đi vào theo nguyên tắc nào, và điều gì xảy ra nếu gói tin không khớp với bất kỳ rule nào? Ngoài ra, khi nào bạn bật NAT trên một policy?",
      hints: [
        "Top-down, first-match wins",
        "Implicit Deny at the bottom (default drop)",
        "Stateful session table (return traffic auto-allowed)",
        "SNAT on LAN→WAN; usually NO NAT on Site-to-Site VPN or internal VLAN-to-VLAN",
      ],
      expectedKeywords: [
        { label: "Top-down first-match evaluation", terms: ["top", "down", "first", "order", "trên xuống", "đầu tiên", "thứ tự"] },
        { label: "Implicit Deny at bottom", terms: ["implicit deny", "deny", "drop", "block", "chặn", "cuối cùng"] },
        { label: "Stateful inspection / session table", terms: ["stateful", "session", "return", "phản hồi", "kết nối"] },
        { label: "NAT enabled for LAN-to-WAN, disabled for internal/VPN", terms: ["nat", "wan", "internet", "vpn", "vlan", "private", "public"] },
      ],
      mentor: {
        coreConceptVi:
          "FortiGate là một Next-Generation Firewall hoạt động theo cơ chế **Stateful** và duyệt Firewall Policy theo thứ tự **từ trên xuống dưới (Top-Down), khớp rule đầu tiên là dừng (First-Match)**. Nếu gói tin đi qua hết tất cả rule mà không khớp rule nào, nó sẽ rơi vào rule **Implicit Deny** ở cuối cùng và bị hủy (drop). Vì là Stateful Firewall, khi chiều đi được cho phép và tạo session trong Session Table, chiều trả về tự động được thông qua mà không cần viết rule ngược lại.",
        enterpriseWhyVi:
          "Một lỗi kinh điển của người mới là đặt rule rộng (`Allow All`) ở trên rule chặn (`Deny`) khiến rule chặn không bao giờ có tác dụng, hoặc quên tắt NAT trên policy Site-to-Site VPN làm mất IP gốc của chi nhánh khiến log/ứng dụng nội bộ lỗi.",
        stepsVi: [
          "1. Đặt các rule cụ thể (Specific Deny / Specific App Allow) lên trên, các rule tổng quát xuống dưới.",
          "2. Kiểm tra điều kiện khớp 6 yếu tố: Incoming Interface, Outgoing Interface, Source, Destination, Schedule, Service.",
          "3. Bật NAT (Source NAT - Use Outgoing Interface Address) khi traffic đi từ LAN Private ra WAN Internet.",
          "4. Tắt NAT khi định tuyến nội bộ giữa các VLAN hoặc qua Site-to-Site IPsec VPN (trừ khi hai đầu bị trùng dải IP private cần NAT chồng dải).",
        ],
        commands: `# Kiểm tra bảng session và soi luồng gói tin qua policy nào trên FortiGate CLI
diagnose debug reset
diagnose debug flow filter addr 10.10.20.15
diagnose debug flow filter port 443
diagnose debug flow show function-name enable
diagnose debug flow trace start 20
diagnose debug enable

# Sau khi xem xong nhớ tắt debug để tránh tốn CPU!
diagnose debug disable`,
        modelAnswerEn:
          "FortiGate evaluates firewall policies top-down on a first-match basis using incoming/outgoing interfaces, source, destination, schedule, and service. Because it is a stateful firewall, once an outbound session is permitted, return traffic is automatically allowed via the session table. If a packet matches no explicit rule, it hits the Implicit Deny rule at the bottom and is silently dropped. Therefore, I always place specific rules—especially explicit deny rules—above broader allow rules. As for NAT, I enable Source NAT on LAN-to-WAN policies so internal RFC1918 addresses translate to the public WAN IP, while I leave NAT disabled on internal inter-VLAN or Site-to-Site VPN policies so original client IPs remain visible for routing, AD authentication, and auditing.",
        modelAnswerVi:
          "FortiGate duyệt firewall policy từ trên xuống dưới theo nguyên tắc khớp đầu tiên dựa trên cổng vào/ra, nguồn, đích, lịch và dịch vụ. Vì là tường lửa stateful, một khi chiều đi được cho phép tạo phiên, lưu lượng phản hồi sẽ tự động đi qua theo bảng session. Nếu gói tin không khớp rule nào, nó sẽ chạm Implicit Deny ở cuối cùng và bị chặn. Do đó tôi luôn đặt các rule cụ thể — nhất là rule chặn — phía trên rule mở rộng. Về NAT, tôi bật Source NAT cho policy từ LAN ra WAN để đổi IP nội bộ sang IP công cộng, còn tắt NAT cho lưu lượng nội bộ giữa các VLAN hoặc Site-to-Site VPN để giữ nguyên IP gốc phục vụ định tuyến, xác thực AD và kiểm toán log.",
        confidenceCheck: {
          questionEn: "Quick check: Which FortiGate CLI tool lets you trace step-by-step which policy ID allowed or dropped a specific packet?",
          questionVi: "Kiểm tra nhanh: Lệnh debug nào trên FortiGate CLI giúp bạn lần theo từng bước xem gói tin bị Policy ID nào cho qua hay chặn lại?",
          quickAnswerVi: "`diagnose debug flow` (kết hợp `filter addr`, `trace start N`, `diagnose debug enable`, và nhớ `diagnose debug disable` sau khi xong).",
        },
      },
    },
    {
      id: "net-l2-ipsec-vpn",
      topic: "network-firewall",
      level: 2,
      round: "Junior–Mid System & Network",
      tags: ["FortiGate", "IPsec VPN", "Phase 1 / Phase 2", "Multi-Branch"],
      questionEn:
        "A Site-to-Site IPsec VPN tunnel between your headquarters FortiGate and a remote branch FortiGate suddenly goes down—or shows Phase 1 up, Phase 2 down. How do you systematically troubleshoot and restore it?",
      questionVi:
        "Đường hầm Site-to-Site IPsec VPN giữa FortiGate trụ sở chính và FortiGate một chi nhánh đột nhiên rớt — hoặc báo Phase 1 Up nhưng Phase 2 Down. Bạn sẽ kiểm tra và khôi phục theo trình tự nào?",
      hints: [
        "Phase 1 (IKE): WAN reachability, UDP 500/4500, PSK, IKEv1/v2, encryption/DH group",
        "Phase 2 (IPsec): Local/Remote subnet selectors, PFS, encryption/lifetime",
        "Static route + Firewall policies (both directions, NAT disabled)",
        "`diagnose debug application ike -1` & `diagnose vpn tunnel list`",
      ],
      expectedKeywords: [
        { label: "Verify WAN connectivity & UDP 500/4500", terms: ["wan", "ping", "500", "4500", "isp", "nat-t", "internet"] },
        { label: "Phase 1 vs Phase 2 mismatch (selectors/proposal/PFS)", terms: ["phase 1", "phase 2", "selector", "subnet", "pfs", "psk", "ike", "dh", "proposal"] },
        { label: "Routing & bidirectional firewall policy (no NAT)", terms: ["route", "static route", "policy", "nat", "hai chiều", "bidirectional"] },
        { label: "FortiGate CLI debug commands", terms: ["diagnose", "ike", "vpn", "tunnel", "log", "sniffer"] },
      ],
      mentor: {
        coreConceptVi:
          "IPsec VPN gồm 2 pha rõ rệt: **Phase 1 (IKE)** tạo kênh quản lý an toàn giữa 2 public IP (UDP 500 / 4500 nếu qua NAT-T), kiểm tra Pre-Shared Key (PSK), phiên bản IKEv1/IKEv2, thuật toán mã hóa (AES256/SHA256) và DH Group. **Phase 2 (IPsec)** tạo đường hầm truyền dữ liệu thực sự, kiểm tra **Phase 2 Selectors** (dải mạng Local/Remote phải đối xứng nhau), thuật toán mã hóa và PFS (Perfect Forward Secrecy). Ngoài ra, tunnel Up nhưng không ping được thường do thiếu Static Route hoặc thiếu Firewall Policy 2 chiều!",
        enterpriseWhyVi:
          "Quản trị hạ tầng đa chi nhánh tại VNTT chắc chắn đụng VPN Site-to-Site hàng tuần (đứt WAN ISP, đổi IP WAN động, hoặc thêm VLAN chi nhánh mới nhưng quên thêm vào Phase 2 Selector).",
        stepsVi: [
          "1. Kiểm tra tầng cơ bản: Cả hai đầu WAN còn Internet không? IP Public có đổi không? (Nếu 1 đầu IP động thì đầu HQ phải cấu hình Dialup User / DDNS).",
          "2. Nếu **Phase 1 Down**: Kiểm tra PSK, IKE version (v1 vs v2), Encryption/Hash/DH Group, và chắc chắn ISP/modem không chặn UDP 500/4500 hoặc ESP (IP protocol 50).",
          "3. Nếu **Phase 1 Up nhưng Phase 2 Down**: 90% là lệch **Phase 2 Selectors** (Local subnet đầu A phải trùng Remote subnet đầu B; nếu dùng Route-based VPN chuẩn nên để `0.0.0.0/0` cả hai đầu và kiểm soát bằng Static Route + Policy!), hoặc lệch PFS / DH Group / Encryption.",
          "4. Chạy `diagnose debug application ike -1` trên FortiGate CLI để đọc chính xác thông báo lỗi (ví dụ `NO_PROPOSAL_CHOSEN` hoặc `INVALID_ID_INFORMATION`).",
          "5. Khi Phase 2 đã Up nhưng vẫn không thông: kiểm tra Static Route trỏ vào VPN interface, Blackhole route dự phòng, và Firewall Policy 2 chiều (tắt NAT).",
        ],
        commands: `# Kiểm tra trạng thái tất cả tunnel & thông số Phase 1/2
get vpn ipsec tunnel summary
diagnose vpn ike gateway list
diagnose vpn tunnel list

# Debug IKE chi tiết theo IP WAN của chi nhánh
diagnose debug reset
diagnose vpn ike log-filter dst-addr4 203.0.113.10
diagnose debug application ike -1
diagnose debug enable

# Xong nhớ tắt debug!
diagnose debug disable`,
        modelAnswerEn:
          "I isolate IPsec issues by layer. First, I confirm both branch and HQ WAN links are up, public IPs haven't changed, and UDP 500/4500 plus ESP aren't blocked upstream. If Phase 1 is down, I check PSK, IKE version, encryption, hash, and DH group mismatch. If Phase 1 is up but Phase 2 is down, the most common culprits are mismatched Phase 2 selectors—where local and remote subnets aren't mirrored—or mismatched PFS/encryption proposals; in route-based FortiGate VPNs, I prefer using `0.0.0.0/0` selectors and controlling traffic via static routes and firewall policies. To pinpoint the exact error like `NO_PROPOSAL_CHOSEN`, I run `diagnose debug application ike -1` with a peer IP filter. Once Phase 2 comes up, I verify bidirectional static routes, disable NAT on the VPN policies, and confirm traffic with `diagnose sniffer packet`.",
        modelAnswerVi:
          "Tôi khoanh vùng sự cố IPsec theo từng lớp. Trước tiên, tôi xác nhận đường WAN cả trụ sở và chi nhánh đều thông, IP public không đổi và UDP 500/4500 cùng giao thức ESP không bị chặn. Nếu Phase 1 down, tôi soi PSK, phiên bản IKE, thuật toán mã hóa, hash và DH group. Nếu Phase 1 đã up mà Phase 2 down, nguyên nhân phổ biến nhất là lệch Phase 2 selector — dải mạng local và remote hai đầu không đối xứng — hoặc lệch PFS/proposal; với Route-based VPN trên FortiGate, tôi ưu tiên để selector `0.0.0.0/0` và kiểm soát bằng static route cùng firewall policy. Để bắt đúng lỗi như `NO_PROPOSAL_CHOSEN`, tôi chạy `diagnose debug application ike -1` lọc theo IP chi nhánh. Khi Phase 2 lên, tôi kiểm tra lại static route 2 chiều, đảm bảo tắt NAT trên policy VPN và xác nhận gói tin qua `diagnose sniffer packet`.",
        confidenceCheck: {
          questionEn: "Quick check: Why do engineers add a low-priority Blackhole static route for remote branch subnets on FortiGate?",
          questionVi: "Kiểm tra nhanh: Tại sao kỹ sư thường thêm một Blackhole static route (ưu tiên thấp hơn) cho dải mạng chi nhánh trên FortiGate?",
          quickAnswerVi: "Để khi đường hầm VPN rớt, gói tin đi tới dải LAN chi nhánh bị hủy tại chỗ thay vì bị đẩy nhầm ra Default Route (WAN Internet) gây rò rỉ gói tin và kẹt session cũ trong bảng session table.",
        },
      },
    },
    {
      id: "net-l2-stp-loop",
      topic: "network-firewall",
      level: 2,
      round: "Junior–Mid System & Network",
      tags: ["STP/RSTP", "Broadcast Storm", "Cisco/Aruba/Ruijie", "BPDU Guard"],
      questionEn:
        "Suddenly, a branch office's entire LAN slows to a crawl, switch port LEDs are flashing rapidly in unison, and users can't get DHCP or reach the gateway. You suspect a Layer 2 switching loop. How do you confirm, isolate, and permanently prevent it?",
      questionVi:
        "Đột nhiên toàn bộ mạng LAN của một chi nhánh chậm tê liệt, đèn LED các cổng switch nhấp nháy dồn dập cùng lúc, người dùng không nhận được DHCP hoặc không ping được gateway. Bạn nghi ngờ bị loop mạng Layer 2. Bạn xác nhận, cô lập và phòng ngừa triệt để như thế nào?",
      hints: [
        "MAC flapping / high CPU / broadcast counters spiking",
        "Check STP Root Bridge & port roles (`show spanning-tree`)",
        "Shutdown offending edge port / disconnect loop cable",
        "Prevent with RSTP, deterministic Root Bridge, PortFast + BPDU Guard, Storm Control",
      ],
      expectedKeywords: [
        { label: "Identify symptoms (MAC flapping / high CPU / broadcast)", terms: ["mac flap", "cpu", "broadcast", "storm", "log", "counter", "packet"] },
        { label: "Check STP topology & locate looping port", terms: ["spanning-tree", "stp", "rstp", "root", "port", "shutdown", "unplug", "cô lập"] },
        { label: "Prevent via BPDU Guard & PortFast/Admin-Edge", terms: ["bpdu guard", "bpduguard", "portfast", "edge", "loop-protect", "rldp"] },
        { label: "Prevent via Storm Control & Root Bridge priority", terms: ["storm control", "storm-control", "root guard", "priority", "4096", "8192"] },
      ],
      mentor: {
        coreConceptVi:
          "Layer 2 Loop xảy ra khi có 2 đường đi song song giữa các switch mà Spanning Tree (STP/RSTP) không chặn được (ví dụ nhân viên cắm 2 đầu dây mạng vào ổ tường, hoặc cắm thêm một con mini-switch rẻ tiền không chạy STP). Vì Ethernet frame không có trường TTL như IP, gói Broadcast/ARP sẽ quay vòng vô tận tạo **Broadcast Storm** làm 100% CPU switch và nghẽn sạch băng thông.",
        enterpriseWhyVi:
          "Rất hay xảy ra ở văn phòng nhiều nhân viên hoặc nhà xưởng (như môi trường logistics/media/doanh nghiệp đa chi nhánh). Nắm chắc cả cách xử lý cháy (cô lập port) lẫn hardening (BPDU Guard, Loop Protect, Storm Control, cố định Root Bridge) trên Cisco/Aruba/Ruijie là kỹ năng cốt lõi của CCNA & Network Engineer.",
        stepsVi: [
          "1. Kết nối vào switch (qua console nếu SSH bị nghẽn), xem log `%SW_MATM-4-MACFLAP_NOTIF` (1 địa chỉ MAC nhảy liên tục giữa 2 cổng) và kiểm tra CPU/broadcast counter trên từng interface.",
          "2. Chạy `show spanning-tree` kiểm tra Root Bridge có bị cướp không và cổng nào đang đẩy hàng chục nghìn gói broadcast/giây.",
          "3. Cô lập nhanh: `shutdown` cổng access nghi vấn hoặc rút uplink từng switch tầng để tìm đúng switch/cổng gây loop, khôi phục mạng cho phần còn lại ngay lập tức.",
          "4. Phòng ngừa vĩnh viễn: Chạy RSTP (`rapid-pvst` / MSTP), set `spanning-tree vlan X priority 4096` cố định Root Bridge trên Core Switch, bật **PortFast + BPDU Guard** trên toàn bộ cổng Access, bật **Loop Protect** (Aruba) / **RLDP** (Ruijie) để bắt cả dumb switch, và bật **Storm Control** giới hạn tỷ lệ broadcast.",
        ],
        commands: `# Cisco IOS: Kiểm tra nguyên nhân & hardening phòng chống loop
show logging | include MACFLAP
show processes cpu sorted
show spanning-tree summary
show interfaces counters broadcast

# Hardening trên các cổng Access (Cisco)
interface range GigabitEthernet0/1 - 48
 switchport mode access
 spanning-tree portfast
 spanning-tree bpduguard enable
 storm-control broadcast level 10.00
 storm-control action trap`,
        modelAnswerEn:
          "When all ports blink rapidly and DHCP/gateway access dies, a Layer 2 broadcast storm is my top suspect. Because SSH may be sluggish during high CPU, I connect via console if needed and look for MAC flapping logs, CPU spikes, and interfaces with rapidly climbing broadcast counters. I isolate the loop by shutting down the offending edge port—or disconnecting floor switch uplinks one by one—to restore the rest of the branch immediately. To prevent it permanently across Cisco, Aruba, and Ruijie switches, I standardize on RSTP, manually pin our core switch as the Root Bridge with lower priority and Root Guard on downlinks, enable PortFast with BPDU Guard on every access port, configure Storm Control to throttle excessive broadcasts, and enable vendor loop-detection features like Aruba Loop Protect or Ruijie RLDP to catch unmanaged mini-switches.",
        modelAnswerVi:
          "Khi tất cả đèn cổng nhấp nháy dồn dập và mất DHCP/gateway, nghi ngờ số một của tôi là broadcast storm do loop Layer 2. Vì SSH có thể bị treo do CPU cao, tôi kết nối qua dây console nếu cần và kiểm tra log MAC flapping, mức tải CPU và cổng nào có bộ đếm broadcast tăng vọt. Tôi cô lập sự cố bằng cách `shutdown` cổng access gây lỗi — hoặc rút dần uplink từng switch tầng — để mạng chi nhánh hồi phục ngay. Để phòng ngừa vĩnh viễn trên hệ thống Cisco, Aruba, Ruijie, tôi chuẩn hóa RSTP, cố định Core Switch làm Root Bridge với priority thấp kèm Root Guard ở cổng downlink, bật PortFast cùng BPDU Guard trên mọi cổng access, cấu hình Storm Control giới hạn broadcast, và bật cơ chế chống loop của hãng như Aruba Loop Protect hoặc Ruijie RLDP để bắt cả switch mini không quản lý.",
        confidenceCheck: {
          questionEn: "Quick check: What happens to a Cisco access port with BPDU Guard enabled when someone accidentally plugs in another STP-enabled switch?",
          questionVi: "Kiểm tra nhanh: Điều gì xảy ra với một cổng access Cisco có bật BPDU Guard khi ai đó vô tình cắm thêm một switch khác có phát BPDU vào?",
          quickAnswerVi: "Cổng đó lập tức chuyển sang trạng thái `err-disabled` (ngắt cổng an toàn) để chặn loop trước khi ảnh hưởng toàn mạng.",
        },
      },
    },
    {
      id: "net-l3-sdwan-multibranch",
      topic: "network-firewall",
      level: 3,
      round: "Senior Multi-site Architecture",
      tags: ["FortiGate SD-WAN", "Performance SLA", "Multi-Branch", "Failover"],
      questionEn:
        "You manage multiple branches connecting to HQ and Microsoft 365. Each branch has two ISP lines (e.g., VNPT + Viettel), and users complain about choppy Teams calls whenever one ISP has packet loss—even though the line isn't completely down. How would you design FortiGate SD-WAN to solve this?",
      questionVi:
        "Bạn quản lý nhiều chi nhánh kết nối về trụ sở chính và Microsoft 365. Mỗi chi nhánh có 2 đường truyền ISP (ví dụ VNPT + Viettel), và nhân viên phàn nàn cuộc gọi Teams bị giật lag mỗi khi một nhà mạng bị rớt gói tin (packet loss) — dù đường truyền chưa rớt hẳn. Bạn sẽ thiết kế FortiGate SD-WAN như thế nào để giải quyết?",
      hints: [
        "SD-WAN Zone + dual WAN members + dual IPsec overlays",
        "Performance SLA health checks (Latency, Jitter, Packet Loss)",
        "SD-WAN Rules: Lowest Cost (SLA) / Best Quality for M365 & Voice",
        "Session failover & asymmetric routing avoidance",
      ],
      expectedKeywords: [
        { label: "SD-WAN Zone & dual ISP/VPN members", terms: ["sd-wan", "zone", "isp", "member", "vpn", "overlay", "dual"] },
        { label: "Performance SLA (Latency, Jitter, Packet Loss)", terms: ["sla", "health check", "latency", "jitter", "packet loss", "probe", "ping", "http"] },
        { label: "Application-aware SD-WAN Rules (Best Quality / Lowest Cost)", terms: ["rule", "best quality", "lowest cost", "isdb", "teams", "m365", "microsoft", "voip", "steer"] },
        { label: "Graceful failover & link weighting / ECMP", terms: ["failover", "switch", "threshold", "backup", "primary", "session", "băng thông"] },
      ],
      mentor: {
        coreConceptVi:
          "Vấn đề 'mạng không đứt hẳn nhưng rớt gói/lag' (brownout) là điểm yếu chí mạng của Static Route failover truyền thống (vốn chỉ chuyển mạch khi cổng vật lý down). **FortiGate SD-WAN** giải quyết triệt để bằng **Performance SLA (Health Check)** đo liên tục 3 chỉ số: **Latency (độ trễ), Jitter (biến thiên độ trễ), và Packet Loss (mất gói)**. Khi ISP chính vượt ngưỡng (ví dụ Packet Loss > 2% hoặc Latency > 100ms), SD-WAN tự động lái lưu lượng Teams/M365/VPN sang ISP thứ hai trước khi người dùng nhận ra!",
        enterpriseWhyVi:
          "Ở Việt Nam (đứt cáp quang biển đi quốc tế hay nghẽn cục bộ giữa VNPT/Viettel/FPT), thiết kế FortiGate SD-WAN có Performance SLA + Internet Service Database (ISDB) cho Microsoft 365 là kiến trúc cực kỳ thực tế cho các công ty đa chi nhánh như VNTT.",
        stepsVi: [
          "1. Gom cả 2 cổng WAN (VNPT, Viettel) vào `virtual-wan-link` (SD-WAN Zone) và dựng 2 đường IPsec VPN overlay song song về HQ (mỗi ISP một tunnel) gom vào zone SD-WAN Overlay.",
          "2. Tạo Performance SLA riêng cho từng mục đích: ví dụ SLA `M365_Health` probe tới endpoint M365/DNS quốc tế (ngưỡng Latency < 100ms, Jitter < 30ms, Packet Loss < 1%) và SLA `HQ_VPN_Health` probe tới loopback/LAN HQ.",
          "3. Viết SD-WAN Rules theo thứ tự ưu tiên: (a) Rule ưu tiên cao nhất cho Microsoft Teams/M365 (dùng ISDB `Microsoft-Office365` / `Microsoft-Teams`) chọn chiến lược **Best Quality** hoặc **Lowest Cost (SLA)**; (b) Rule cho VPN về HQ dùng Overlay SLA; (c) Rule Internet thông thường cân bằng tải hoặc đẩy sang đường phụ.",
          "4. Cấu hình `set snat-route-change enable` (khi cần) và kiểm tra thời gian failback (`hold-down-time`) để tránh đường truyền chập chờn gây nhấp nháy (flapping) liên tục.",
        ],
        commands: `# Kiểm tra sức khỏe các đường ISP và SLA trên FortiGate CLI
diagnose sys sdwan health-check status
diagnose sys sdwan service
diagnose sys sdwan member

# Ví dụ kiểm tra nhanh đường nào đang được chọn cho lưu lượng Teams/M365
diagnose sys sdwan intf-sla-log wan1`,
        modelAnswerEn:
          "Traditional link failover only reacts to hard link-down events, so it fails during ISP brownouts like packet loss or international cable congestion. To solve this on FortiGate, I place both ISP links into an SD-WAN zone and build dual IPsec overlays to HQ. Next, I configure Performance SLA health checks monitoring latency, jitter, and packet loss toward both Microsoft 365 endpoints and an HQ internal probe IP—setting strict thresholds for real-time voice, such as under 100ms latency, 30ms jitter, and 1% packet loss. I then create application-aware SD-WAN rules using FortiGate's Internet Service Database (ISDB) for Microsoft Teams and M365 with Best Quality or Lowest Cost (SLA) steering, plus a hold-down timer to prevent flapping. That way, the moment ISP 1 degrades, Teams and VPN traffic seamlessly steer onto ISP 2 before calls drop.",
        modelAnswerVi:
          "Cơ chế failover truyền thống chỉ phản ứng khi đường truyền rớt hẳn nên bó tay trước tình trạng nghẽn/rớt gói (brownout) hay đứt cáp quốc tế. Để xử lý trên FortiGate, tôi gom cả hai đường ISP vào một SD-WAN Zone và dựng 2 tunnel IPsec song song về HQ. Sau đó tôi tạo các Performance SLA đo liên tục độ trễ (latency), jitter và packet loss tới cả endpoint Microsoft 365 lẫn IP probe tại HQ — đặt ngưỡng chặt cho thoại thời gian thực như latency < 100ms, jitter < 30ms, packet loss < 1%. Tiếp theo, tôi thiết lập SD-WAN rules nhận diện ứng dụng qua ISDB cho Teams/M365 theo cơ chế Best Quality hoặc Lowest Cost (SLA), kèm hold-down timer chống nhấp nháy. Nhờ vậy, ngay khi ISP 1 suy giảm chất lượng, lưu lượng Teams và VPN tự động chuyển mượt sang ISP 2 trước khi cuộc gọi bị rớt.",
        confidenceCheck: {
          questionEn: "Quick check: Which three network metrics does FortiGate SD-WAN Performance SLA measure to detect a degraded link?",
          questionVi: "Kiểm tra nhanh: Ba chỉ số mạng nào được FortiGate SD-WAN Performance SLA đo để phát hiện đường truyền suy giảm chất lượng?",
          quickAnswerVi: "Latency (độ trễ), Jitter (độ biến thiên trễ), và Packet Loss (tỷ lệ mất gói tin).",
        },
      },
    },
    {
      id: "net-l4-crisis-ha-failover",
      topic: "network-firewall",
      level: 4,
      round: "High-Pressure Incident Escalation",
      tags: ["FortiGate HA", "Core Outage", "Asymmetric Routing", "P1 Crisis"],
      questionEn:
        "During peak business hours, the primary FortiGate in an Active-Passive HA cluster suffers a hardware failure. Failover triggers, but half of the remote branches lose access to HQ servers and certain internal VLANs experience random TCP drops. Walk me through your emergency recovery and root-cause investigation.",
      questionVi:
        "Vào giờ cao điểm, con FortiGate chính trong cụm HA Active-Passive bị hỏng phần cứng. Hệ thống đã chuyển sang con phụ, nhưng một nửa số chi nhánh mất kết nối tới server tại HQ và một số VLAN nội bộ bị rớt kết nối TCP chập chờn. Hãy trình bày quy trình cứu hộ khẩn cấp và tìm nguyên nhân gốc rễ.",
      hints: [
        "Verify HA status, sync state, and monitored interfaces (`get sys ha status`)",
        "Check physical cabling & L2 switch port VLAN/LACP parity on Secondary unit",
        "Check Gratuitous ARP (GARP) update on upstream ISP/Core Switch & IPsec renegotiation",
        "Check Asymmetric Routing (TCP SYN/ACK taking different paths)",
      ],
      expectedKeywords: [
        { label: "Inspect HA cluster state & config sync", terms: ["ha status", "sync", "checksum", "primary", "secondary", "passive", "heartbeat"] },
        { label: "Verify Secondary cabling, switch VLANs & LACP parity", terms: ["cable", "port", "vlan", "lacp", "trunk", "switch", "dây", "cổng"] },
        { label: "Check GARP / ARP cache & IPsec VPN re-establishment", terms: ["arp", "garp", "mac", "vpn", "ipsec", "flush", "clear"] },
        { label: "Diagnose Asymmetric Routing / TCP session drops", terms: ["asymmetric", "bất đối xứng", "tcp", "syn", "session", "sniffer", "debug flow", "route"] },
      ],
      mentor: {
        coreConceptVi:
          "Khi cụm HA Active-Passive chuyển mạch (failover) mà chỉ 'một nửa' mạng chạy được, 90% nguyên nhân nằm ở 4 điểm: (1) Cổng vật lý hoặc cấu hình Trunk/VLAN/LACP trên switch nối vào FortiGate Secondary bị thiếu VLAN so với con Primary (lỗi cực hay gặp khi trước đó có thêm VLAN mới nhưng quên cấu hình đồng bộ sang cổng của con dự phòng!); (2) Cấu hình HA bị lệch (out-of-sync); (3) Upstream ISP/Core Switch chưa cập nhật MAC ảo qua Gratuitous ARP (GARP); hoặc (4) Xuất hiện **Asymmetric Routing** (gói SYN đi qua con mới nhưng SYN-ACK trả về đường khác khiến stateful firewall drop gói TCP).",
        enterpriseWhyVi:
          "Đây là kịch bản phỏng vấn Senior/Lead Network Engineer kinh điển vì nó kiểm tra tư duy hệ thống thực chiến: HA không tự nhiên hoàn hảo nếu tầng L1/L2 (cáp, VLAN trunk, LACP) và tầng L3 (GARP, routing) không được kiểm chứng định kỳ.",
        stepsVi: [
          "1. Xác nhận trạng thái HA & đồng bộ cấu hình trên Secondary bằng `get system ha status` và `diagnose sys ha checksum show`.",
          "2. Chạy `diagnose debug flow` cho 1 IP VLAN bị rớt TCP và 1 IP chi nhánh mất VPN: nếu thấy `iprope_in_check() check failed` hoặc `no session matched` (TCP non-SYN drop) → đích thị **Asymmetric Routing** hoặc chưa sync session (`session-pickup`).",
          "3. So sánh ngay bảng cổng switch nối vào Primary vs Secondary: kiểm tra tất cả VLAN trên cổng Trunk, trạng thái LACP port-channel, và dây nối tới cả 2 ISP modem/switch WAN (rất hay có tình trạng 1 đường ISP chỉ cắm vào con Primary mà không qua WAN switch tới con Secondary!).",
          "4. Với các chi nhánh mất VPN, kiểm tra bảng ARP trên thiết bị ISP upstream (phát lại GARP hoặc bounce interface nếu cần) và kiểm tra `get vpn ipsec tunnel summary` xem tunnel nào cần clear/re-initiate.",
          "5. Sau khi ổn định toàn bộ dịch vụ, lên lịch bảo trì thay thế RMA con Primary, chuẩn hóa checklist 'HA Failover Drill hàng quý' và kiểm tra đối xứng cổng switch mỗi khi thêm VLAN/ISP mới.",
        ],
        commands: `# Kiểm tra trạng thái HA, đồng bộ config và cổng vật lý trên FortiGate Secondary
get system ha status
diagnose sys ha checksum show
get system interface physical
get vpn ipsec tunnel summary

# Soi gói tin bị drop (tìm asymmetric routing / non-SYN drop)
diagnose debug flow filter addr 10.20.1.50
diagnose debug flow trace start 30
diagnose debug enable`,
        modelAnswerEn:
          "First, I verify the secondary FortiGate's health and configuration sync using `get system ha status` and `diagnose sys ha checksum show`. When failover breaks half the branches and causes sporadic TCP drops, I immediately check three common failure domains. First, Layer 1/2 parity: I compare switch trunk VLANs, LACP port-channels, and WAN switch connections between the primary and secondary firewalls—it's very common for a newer VLAN or second ISP uplink to be missing on the secondary's switch ports. Second, ARP and VPN state: I confirm upstream ISP routers and core switches updated the virtual MAC via Gratuitous ARP and verify IPsec tunnel re-negotiation. Third, I run `diagnose debug flow` on an affected VLAN host to catch asymmetric routing or missing `session-pickup`, where return TCP packets get dropped as out-of-state. Once cabling, VLAN parity, or routes are corrected and branch traffic is verified, I open an RMA for the failed primary and add quarterly failover drills plus port-parity audits to our change management process.",
        modelAnswerVi:
          "Trước tiên, tôi kiểm tra tình trạng và độ đồng bộ cấu hình của FortiGate Secondary bằng `get system ha status` và `diagnose sys ha checksum show`. Khi failover làm mất một nửa chi nhánh và rớt TCP chập chờn, tôi kiểm tra ngay 3 vùng lỗi kinh điển. Thứ nhất là tính đối xứng Layer 1/2: so sánh danh sách VLAN trên cổng trunk, LACP và đấu nối WAN switch giữa con chính và con phụ — rất hay xảy ra lỗi khi VLAN mới hoặc đường ISP thứ 2 bị quên cấu hình sang cổng con dự phòng. Thứ hai là ARP và trạng thái VPN: đảm bảo router ISP và core switch đã cập nhật MAC ảo qua Gratuitous ARP và kiểm tra đàm phán lại IPsec tunnel. Thứ ba, tôi chạy `diagnose debug flow` cho một máy bị rớt TCP để bắt lỗi asymmetric routing hoặc thiếu `session-pickup` khiến gói TCP trả về bị hủy. Sau khi khắc phục đấu nối/VLAN/định tuyến và xác nhận thông toàn bộ chi nhánh, tôi làm thủ tục RMA thiết bị hỏng và bổ sung quy trình diễn tập failover định kỳ hàng quý.",
        confidenceCheck: {
          questionEn: "Quick check: What FortiGate HA setting synchronizes live TCP/UDP sessions to the passive unit so users don't get disconnected during a failover?",
          questionVi: "Kiểm tra nhanh: Tùy chọn nào trong cấu hình FortiGate HA giúp đồng bộ các phiên TCP/UDP đang mở sang con dự phòng để người dùng không bị ngắt kết nối khi failover?",
          quickAnswerVi: "`set session-pickup enable` (và `set session-pickup-connectionless enable` nếu muốn đồng bộ cả phiên UDP/ICMP).",
        },
      },
    },

    // =========================================================================
    // 3. WINDOWS / LINUX SYSADMIN (sysadmin)
    // =========================================================================
    {
      id: "sys-l1-linux-systemd",
      topic: "sysadmin",
      level: 1,
      round: "HR & Technical Screen",
      tags: ["Linux", "systemd", "Permissions", "LPIC"],
      questionEn:
        "A critical Linux service (such as `nginx` or `sshd`) fails to start after a configuration change. Which commands do you use to inspect its status, read its logs, and verify file permissions or listening ports?",
      questionVi:
        "Một dịch vụ quan trọng trên Linux (như `nginx` hoặc `sshd`) không khởi động được sau khi sửa file cấu hình. Bạn dùng những câu lệnh nào để kiểm tra trạng thái, đọc log và kiểm tra phân quyền file hoặc cổng mạng đang lắng nghe?",
      hints: [
        "`systemctl status <service>` & config syntax test (`nginx -t`, `sshd -t`)",
        "`journalctl -u <service> -xe`",
        "`ls -la`, `chmod`/`chown`, SELinux context if RHEL",
        "`ss -tulnp` to check port conflicts",
      ],
      expectedKeywords: [
        { label: "systemctl status / restart & syntax validation", terms: ["systemctl", "nginx -t", "sshd -t", "status", "syntax", "config"] },
        { label: "journalctl / /var/log inspection", terms: ["journalctl", "/var/log", "log", "dmesg"] },
        { label: "Port conflict check with ss / netstat / lsof", terms: ["ss ", "ss -", "netstat", "lsof", "port", "bind", "80", "443", "22"] },
        { label: "File permissions (chmod/chown) / SELinux", terms: ["chmod", "chown", "ls -l", "permission", "selinux", "quyền"] },
      ],
      mentor: {
        coreConceptVi:
          "Khi một daemon Linux lỗi không lên, quy trình chuẩn LPIC luôn đi theo 4 bước gọn gàng: (1) Kiểm tra trạng thái & thông báo lỗi ngắn bằng `systemctl status`, (2) Test cú pháp file cấu hình trước (`nginx -t`, `sshd -t`), (3) Đọc nhật ký chi tiết bằng `journalctl -u <service> -xe`, và (4) Kiểm tra xem có bị trùng cổng (`ss -tulnp`), sai phân quyền file/key (`ls -la`, `chmod`/`chown`), hay bị SELinux/AppArmor chặn không.",
        enterpriseWhyVi:
          "Thành có chứng chỉ Linux System Administrator và LPIC-2 (2026) — trả lời trôi chảy bộ lệnh hiện đại (`systemctl`, `journalctl`, `ss` thay vì chỉ nhắc `service`/`netstat` cũ) cho thấy kiến thức cập nhật và kinh nghiệm thực hành tốt.",
        stepsVi: [
          "1. Chạy `systemctl status nginx --no-pager` để thấy ngay exit code và dòng lỗi đầu tiên.",
          "2. Chạy kiểm tra cú pháp: `nginx -t` (hoặc `sshd -t` trước khi reload SSH để không bao giờ tự khóa mình khỏi server!).",
          "3. Đọc log chi tiết với `journalctl -u nginx -n 50 --no-pager` hoặc `/var/log/nginx/error.log`.",
          "4. Kiểm tra xung đột cổng bằng `ss -tulnp | grep :80` và kiểm tra quyền sở hữu file/chứng chỉ SSL bằng `ls -la` (và `ls -Z` / `audit.log` nếu dùng RHEL/Rocky có SELinux).",
        ],
        commands: `# 1. Kiểm tra cú pháp cấu hình trước khi restart
sudo nginx -t
sudo sshd -t

# 2. Xem trạng thái dịch vụ và log systemd mới nhất
sudo systemctl status nginx --no-pager
sudo journalctl -u nginx -n 50 --no-pager

# 3. Kiểm tra trùng cổng lắng nghe & phân quyền file
sudo ss -tulnp | grep -E ':80|:443|:22'
ls -la /etc/nginx/conf.d/`,
        modelAnswerEn:
          "First, I run `systemctl status <service>` and check the service's built-in syntax validator—like `nginx -t` or `sshd -t`—because configuration typos are the most common cause after an edit. Next, I inspect detailed startup errors using `journalctl -u <service> -xe` and application logs under `/var/log/`. If the syntax is valid, I run `ss -tulnp` to verify no other process is already bound to the same port, and check file ownership and permissions with `ls -la`—plus SELinux denials in `/var/log/audit/audit.log` on RHEL-based servers. Once fixed, I validate the config again and reload gracefully with `systemctl reload` or `restart`.",
        modelAnswerVi:
          "Trước tiên, tôi chạy `systemctl status <service>` và dùng công cụ kiểm tra cú pháp có sẵn như `nginx -t` hoặc `sshd -t`, vì lỗi gõ sai cấu hình là nguyên nhân phổ biến nhất sau khi chỉnh sửa. Tiếp theo, tôi đọc chi tiết lỗi khởi động qua `journalctl -u <service> -xe` và log ứng dụng trong `/var/log/`. Nếu cú pháp đúng, tôi chạy `ss -tulnp` để kiểm tra xem có tiến trình nào chiếm sẵn cổng không, đồng thời kiểm tra phân quyền file bằng `ls -la` — cộng thêm log SELinux trong `/var/log/audit/audit.log` nếu chạy RHEL/Rocky. Sau khi sửa xong, tôi test lại cú pháp rồi mới reload hoặc restart dịch vụ.",
        confidenceCheck: {
          questionEn: "Quick check: Why should you ALWAYS run `sshd -t` and keep your existing SSH session open when testing a new `/etc/ssh/sshd_config`?",
          questionVi: "Kiểm tra nhanh: Tại sao bạn LUÔN phải chạy `sshd -t` và giữ nguyên phiên SSH hiện tại khi thử cấu hình mới cho `/etc/ssh/sshd_config`?",
          quickAnswerVi: "Để tránh lỗi cú pháp làm dịch vụ SSH không khởi động lại được hoặc tự khóa quyền đăng nhập của chính mình. Giữ phiên cũ mở và mở một terminal mới để test đăng nhập trước khi đóng phiên cũ!",
        },
      },
    },
    {
      id: "sys-l1-win-fsmo-dns",
      topic: "sysadmin",
      level: 1,
      round: "HR & Technical Screen",
      tags: ["Windows Server", "AD DS", "FSMO Roles", "DNS/DHCP"],
      questionEn:
        "In a Windows Server Active Directory domain with two Domain Controllers, what are the five FSMO roles, and how do you configure DNS and DHCP for high availability?",
      questionVi:
        "Trong một domain Windows Server Active Directory có hai Domain Controller, 5 vai trò FSMO là gì, và bạn cấu hình DNS cùng DHCP như thế nào để đạt tính sẵn sàng cao (High Availability)?",
      hints: [
        "Forest-wide: Schema Master, Domain Naming Master",
        "Domain-wide: PDC Emulator, RID Master, Infrastructure Master",
        "AD-Integrated DNS (both DCs point to partner primary, 127.0.0.1 secondary)",
        "DHCP Failover (Load Balance or Hot Standby)",
      ],
      expectedKeywords: [
        { label: "Forest FSMO roles (Schema & Domain Naming)", terms: ["schema", "domain naming"] },
        { label: "Domain FSMO roles (PDC, RID, Infrastructure)", terms: ["pdc", "rid", "infrastructure"] },
        { label: "AD-Integrated DNS on both DCs", terms: ["ad-integrated", "dns", "127.0.0.1", "primary", "secondary", "forwarder"] },
        { label: "DHCP Failover (Load Balance / Hot Standby)", terms: ["dhcp", "failover", "load balance", "hot standby", "scope", "80/20"] },
      ],
      mentor: {
        coreConceptVi:
          "Active Directory chạy đa chủ (multi-master), nhưng có 5 tác vụ nhạy cảm chỉ 1 DC được phép xử lý tại một thời điểm để tránh xung đột — gọi là **5 FSMO Roles**: 2 role cấp Forest (Schema Master, Domain Naming Master) và 3 role cấp Domain (**PDC Emulator** — cực quan trọng cho đồng bộ giờ NTP, đổi mật khẩu, khóa tài khoản, sửa GPO; **RID Master** — cấp dải SID cho đối tượng mới; **Infrastructure Master** — cập nhật tham chiếu xuyên domain). Để HA cho DNS & DHCP, dùng **AD-Integrated DNS** (tự đồng bộ qua AD Replication) và **DHCP Failover** (Load Balance 50/50 hoặc Hot Standby 80/20).",
        enterpriseWhyVi:
          "Đây là câu hỏi kiểm tra nền tảng Microsoft Pro Administrator. Chi tiết cấu hình DNS trên 2 DC (DC1 trỏ Primary DNS sang DC2, Secondary về `127.0.0.1`, và ngược lại) là best practice Microsoft giúp tránh lỗi 'DNS island' khi reboot DC.",
        stepsVi: [
          "1. Kiểm tra DC nào đang giữ 5 role bằng `netdom query fsmo`.",
          "2. Chạy AD-Integrated DNS trên cả hai DC, thiết lập NIC của DC1 trỏ Primary DNS = IP DC2, Secondary = `127.0.0.1` (và ngược lại với DC2); cấu hình Forwarders ra DNS tin cậy.",
          "3. Cấu hình DHCP Failover giữa 2 server (Load Balance cho cùng site hoặc Hot Standby cho chi nhánh dự phòng) để mất 1 server user vẫn nhận IP bình thường.",
          "4. Đảm bảo PDC Emulator đồng bộ giờ chuẩn từ nguồn NTP tin cậy bên ngoài để tránh lệch giờ >5 phút gây lỗi Kerberos.",
        ],
        commands: `# Kiểm tra 5 FSMO roles
netdom query fsmo

# Kiểm tra cấu hình NTP trên PDC Emulator
w32tm /query /status

# Kiểm tra nhanh trạng thái DHCP Failover bằng PowerShell
Get-DhcpServerv4Failover`,
        modelAnswerEn:
          "Active Directory has five FSMO roles: two forest-wide roles—Schema Master and Domain Naming Master—and three domain-wide roles—PDC Emulator, RID Master, and Infrastructure Master. Among them, the PDC Emulator is the most time-critical day to day because it handles authoritative time sync, password updates, account lockouts, and GPO edits. For high availability with two Domain Controllers, I deploy AD-Integrated DNS zones on both DCs so DNS records replicate automatically, pointing each DC's primary DNS to its partner and secondary to `127.0.0.1` to prevent DNS islanding on reboot. For DHCP, I configure Windows DHCP Failover in Load Balance mode within the same site—or Hot Standby across sites—so clients continue receiving leases seamlessly if one server goes offline.",
        modelAnswerVi:
          "Active Directory có 5 vai trò FSMO: 2 vai trò cấp Forest là Schema Master và Domain Naming Master, cùng 3 vai trò cấp Domain là PDC Emulator, RID Master và Infrastructure Master. Trong đó, PDC Emulator nhạy cảm nhất hàng ngày vì nó đảm nhận đồng bộ thời gian chuẩn, cập nhật mật khẩu, khóa tài khoản và chỉnh sửa GPO. Để đạt tính sẵn sàng cao với hai Domain Controller, tôi dùng AD-Integrated DNS trên cả hai DC để bản ghi tự đồng bộ, cấu hình NIC mỗi DC trỏ Primary DNS về DC đối tác và Secondary về `127.0.0.1` nhằm tránh lỗi DNS island khi khởi động lại. Với DHCP, tôi bật DHCP Failover chế độ Load Balance trong cùng site hoặc Hot Standby liên chi nhánh để máy trạm vẫn nhận IP mượt mà khi một server gặp sự cố.",
        confidenceCheck: {
          questionEn: "Quick check: What happens to Active Directory Kerberos authentication if a workstation's clock drifts more than 5 minutes from the Domain Controller?",
          questionVi: "Kiểm tra nhanh: Điều gì xảy ra với xác thực Kerberos trong Active Directory nếu đồng hồ máy trạm lệch quá 5 phút so với Domain Controller?",
          quickAnswerVi: "Xác thực Kerberos sẽ thất bại (báo lỗi clock skew too great), user không thể đăng nhập domain hoặc truy cập file share/dịch vụ nội bộ.",
        },
      },
    },
    {
      id: "sys-l2-linux-disk-inode",
      topic: "sysadmin",
      level: 2,
      round: "Junior–Mid System & Network",
      tags: ["Linux", "LPIC-2", "Inode Exhaustion", "Deleted Open Files"],
      questionEn:
        "A production Linux server reports `No space left on device`, yet `df -h` shows the root partition is only 60% full. What are the two most likely root causes, and how do you diagnose and fix them without rebooting?",
      questionVi:
        "Một máy chủ Linux production báo lỗi `No space left on device`, nhưng chạy `df -h` lại thấy phân vùng gốc mới đầy 60%. Hai nguyên nhân phổ biến nhất là gì, và bạn chẩn đoán cũng như khắc phục mà không cần khởi động lại máy chủ như thế nào?",
      hints: [
        "Cause 1: Inode exhaustion (`df -i` = 100%) from millions of tiny files",
        "Cause 2: Deleted files still held open by a running process (`lsof +L1`)",
        "Find heavy inode directories without OOM",
        "Truncate/reload process safely instead of `rm` on active log",
      ],
      expectedKeywords: [
        { label: "Inode exhaustion checked with df -i", terms: ["inode", "df -i", "tiny file", "small file", "file nhỏ", "100%"] },
        { label: "Deleted files still open by process (lsof)", terms: ["lsof", "deleted", "open", "file descriptor", "process", "tiến trình"] },
        { label: "Safe cleanup / reload / truncate without reboot", terms: ["reload", "restart", "truncate", "find", "xargs", "logrotate", "no reboot", "không reboot"] },
        { label: "Prevention with logrotate / monitoring", terms: ["logrotate", "monitor", "alert", "cron", "zabbix", "prometheus"] },
      ],
      mentor: {
        coreConceptVi:
          "Đây là câu hỏi LPIC-2 kinh điển cực kỳ thực tế! Khi `df -h` vẫn còn trống 40% nhưng hệ thống báo `No space left on device`, có 2 thủ phạm chính: (1) **Hết Inode (`df -i` đạt 100%)** do hàng triệu file rác siêu nhỏ (ví dụ PHP session, mail queue, cache) chiếm hết bảng chỉ mục file; hoặc (2) **File dung lượng lớn đã bị `rm` nhưng tiến trình đang chạy vẫn giữ File Descriptor mở** (`lsof +L1` / `lsof | grep deleted`) — dung lượng thực chỉ được giải phóng khi tiến trình đó đóng file (reload/restart) hoặc truncate file descriptor.",
        enterpriseWhyVi:
          "Kỹ sư Linux biết phân biệt block space (`df -h`) với inode (`df -i`) và hiểu cơ chế file descriptor của kernel xử lý sự cố chỉ trong 5 phút mà không làm gián đoạn server bằng lệnh reboot.",
        stepsVi: [
          "1. Chạy `df -i` kiểm tra cột `IUse%`. Nếu đạt 100%, tìm thư mục chứa nhiều file nhỏ nhất (thường là `/var/spool`, `/tmp`, `/var/lib/php/sessions`) và xóa theo lô bằng `find ... -delete` (tránh `rm *` bị lỗi Argument list too long).",
          "2. Chạy `sudo lsof +L1` (hoặc `sudo lsof | grep deleted`) để xem tiến trình nào đang giữ file đã xóa (ví dụ `nginx`, `java`, `rsyslog`).",
          "3. Giải phóng dung lượng an toàn: gửi tín hiệu reload nhẹ nhàng (`systemctl reload nginx` hoặc `kill -USR1`) hoặc nếu không thể restart tiến trình đang chạy, làm rỗng trực tiếp file descriptor qua `truncate -s 0 /proc/<PID>/fd/<FD>`.",
          "4. Phòng ngừa lâu dài: Cấu hình `logrotate` chuẩn (`copytruncate` hoặc `postrotate` reload), dọn session định kỳ bằng systemd timer, và thêm cảnh báo monitoring cả Disk % lẫn Inode %.",
        ],
        commands: `# 1. Kiểm tra hết Inode
df -i

# Tìm thư mục ngốn nhiều Inode nhất trong /var
sudo find /var -xdev -printf '%h\n' | sort | uniq -c | sort -rn | head -n 10

# 2. Kiểm tra file đã bị xóa nhưng tiến trình vẫn đang mở
sudo lsof +L1

# 3. Giải phóng an toàn: reload dịch vụ hoặc làm rỗng FD (không cần reboot)
sudo systemctl reload nginx
# Hoặc trường hợp khẩn cấp:
# sudo truncate -s 0 /proc/<PID>/fd/<FD>`,
        modelAnswerEn:
          "When `df -h` shows free disk space but applications throw `No space left on device`, I immediately check two classic Linux causes. First, inode exhaustion: I run `df -i` to see if `IUse%` hit 100% due to millions of tiny files in directories like `/var/spool`, `/tmp`, or session caches, then locate and purge them safely with `find ... -delete`. Second, deleted-but-open files: if someone ran `rm` on an active multi-gigabyte log file, the kernel doesn't free the blocks until the holding process releases its file descriptor. I run `lsof +L1` to identify the PID and gracefully reload that daemon—or truncate `/proc/<PID>/fd/<FD>` if restarting is unacceptable. Finally, I configure `logrotate` and add inode monitoring alerts so it never recurs.",
        modelAnswerVi:
          "Khi `df -h` báo còn dung lượng trống nhưng ứng dụng báo `No space left on device`, tôi kiểm tra ngay hai nguyên nhân kinh điển trên Linux. Thứ nhất là cạn kiệt inode: tôi chạy `df -i` xem `IUse%` có chạm 100% do hàng triệu file nhỏ ở `/var/spool`, `/tmp` hay thư mục session không, rồi tìm và xóa an toàn bằng `find ... -delete`. Thứ hai là file đã xóa nhưng vẫn bị tiến trình giữ mở: nếu ai đó dùng `rm` xóa một file log lớn đang được ghi, kernel sẽ chưa giải phóng block cho tới khi tiến trình nhả file descriptor. Tôi chạy `lsof +L1` để tìm PID và reload nhẹ nhàng dịch vụ đó — hoặc truncate `/proc/<PID>/fd/<FD>` nếu không thể restart. Sau đó tôi cấu hình `logrotate` và thêm cảnh báo giám sát inode để không lặp lại.",
        confidenceCheck: {
          questionEn: "Quick check: What is the safe way to empty an active 20 GB log file on Linux without deleting its inode or restarting the app?",
          questionVi: "Kiểm tra nhanh: Cách an toàn để làm rỗng một file log 20 GB đang được ứng dụng ghi trên Linux mà không xóa inode hay restart ứng dụng là gì?",
          quickAnswerVi: "Dùng `truncate -s 0 /path/to/app.log` (hoặc `: > /path/to/app.log`) để đưa kích thước file về 0 ngay lập tức trong khi vẫn giữ nguyên inode và file descriptor.",
        },
      },
    },
    {
      id: "sys-l2-linux-hardening",
      topic: "sysadmin",
      level: 2,
      round: "Junior–Mid System & Network",
      tags: ["Linux Hardening", "SSH", "Firewall", "LPIC-2"],
      questionEn:
        "You just provisioned a fresh Linux server that will host an internal web service and be administered over SSH. What are your essential OS hardening steps before putting it into production?",
      questionVi:
        "Bạn vừa cài mới một máy chủ Linux sẽ chạy một dịch vụ web nội bộ và quản trị qua SSH. Những bước tăng cường bảo mật hệ điều hành (OS Hardening) thiết yếu bạn thực hiện trước khi đưa lên production là gì?",
      hints: [
        "Patch OS + minimize installed packages/open ports",
        "SSH hardening: disable root login, key-based auth only, AllowUsers/bastion",
        "Host firewall (`ufw`/`firewalld`/`nftables`) default deny + `fail2ban`",
        "MAC (SELinux/AppArmor), auditd/rsyslog, least-privilege sudo",
      ],
      expectedKeywords: [
        { label: "SSH hardening (no root login, key auth)", terms: ["ssh", "key", "permitrootlogin", "passwordauthentication", "root", "bastion"] },
        { label: "Host firewall (ufw/firewalld/nftables) default deny", terms: ["ufw", "firewalld", "iptables", "nftables", "firewall", "port"] },
        { label: "Patching, minimal services & least-privilege sudo", terms: ["update", "patch", "sudo", "least privilege", "minimal", "disable"] },
        { label: "Brute-force protection, SELinux/AppArmor & logging", terms: ["fail2ban", "selinux", "apparmor", "audit", "log", "syslog", "automatic"] },
      ],
      mentor: {
        coreConceptVi:
          "Linux Hardening theo tiêu chuẩn doanh nghiệp (CIS Benchmark / LPIC-2) dựa trên nguyên tắc **giảm bề mặt tấn công (Attack Surface Reduction)** và **phòng thủ theo chiều sâu (Defense in Depth)**: chỉ mở đúng dịch vụ/port cần thiết, khóa chặt SSH bằng SSH Key + tắt root login, bật host firewall (`firewalld`/`ufw`) theo kiểu default-deny, giữ nguyên SELinux/AppArmor ở chế độ enforcing, và đẩy log tập trung.",
        enterpriseWhyVi:
          "Máy chủ Linux mới cài mặc định thường mở SSH password authentication và chưa giới hạn IP quản trị. Thực hiện checklist hardening chuẩn trước khi go-live ngăn chặn phần lớn tấn công brute-force và leo thang đặc quyền nội bộ.",
        stepsVi: [
          "1. Cập nhật toàn bộ bản vá bảo mật (`apt update && apt upgrade` hoặc `dnf update`), bật `unattended-upgrades` (chỉ security patch hoặc theo lịch bảo trì) và gỡ bỏ gói/dịch vụ thừa.",
          "2. Tạo tài khoản admin riêng cấp quyền `sudo` tối thiểu, cấu hình SSH Key (ED25519), sau đó trong `/etc/ssh/sshd_config` đặt `PermitRootLogin no`, `PasswordAuthentication no`, `AllowGroups ssh-admins` (test bằng `sshd -t` trước khi reload!).",
          "3. Bật host firewall (`ufw` hoặc `firewalld`/`nftables`): mặc định chặn chiều vào, chỉ mở port 443/80 cho mạng hợp lệ và chỉ cho phép SSH (port 22) từ Management VLAN / Jump Host.",
          "4. Cài `fail2ban` chống brute-force, giữ SELinux/AppArmor bật ở chế độ Enforcing, bật `auditd` + đồng bộ log về SIEM/Syslog trung tâm, và kiểm tra lại các cổng đang mở bằng `ss -tulnp`.",
        ],
        commands: `# Kiểm tra cấu hình SSH an toàn (/etc/ssh/sshd_config.d/99-hardening.conf)
# PermitRootLogin no
# PasswordAuthentication no
# PubkeyAuthentication yes
# MaxAuthTries 3
sudo sshd -t && sudo systemctl reload sshd

# Ví dụ bật UFW chỉ cho SSH từ Management VLAN 10.99.0.0/24 và HTTPS
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow from 10.99.0.0/24 to any port 22 proto tcp
sudo ufw allow 443/tcp
sudo ufw enable && sudo ufw status verbose`,
        modelAnswerEn:
          "Before putting any Linux server into production, I follow a baseline hardening checklist. First, I apply all security patches and remove unnecessary packages or daemons to minimize the attack surface. Second, I create named admin accounts with least-privilege `sudo`, enforce ED25519 SSH key authentication, set `PermitRootLogin no` and `PasswordAuthentication no` in `sshd_config`, and validate with `sshd -t`. Third, I enable the host firewall (`ufw` or `firewalld`) with a default-deny inbound policy, permitting only HTTPS to users and restricting SSH exclusively to our Management VLAN or jump host, backed by `fail2ban`. Finally, I keep SELinux or AppArmor in enforcing mode, enable `auditd` with centralized syslog forwarding, and verify open sockets with `ss -tulnp`.",
        modelAnswerVi:
          "Trước khi đưa bất kỳ máy chủ Linux nào lên production, tôi áp dụng checklist hardening tiêu chuẩn. Đầu tiên, tôi cập nhật đủ các bản vá bảo mật và gỡ bỏ gói/dịch vụ không cần thiết để thu nhỏ bề mặt tấn công. Thứ hai, tôi tạo tài khoản quản trị định danh với quyền `sudo` tối thiểu, bắt buộc xác thực bằng khóa SSH ED25519, tắt `PermitRootLogin` và `PasswordAuthentication` trong `sshd_config`, rồi kiểm tra lại bằng `sshd -t`. Thứ ba, tôi bật host firewall (`ufw` hoặc `firewalld`) mặc định chặn chiều vào, chỉ mở HTTPS cho người dùng và giới hạn SSH từ Management VLAN hoặc jump host, kết hợp `fail2ban`. Cuối cùng, tôi giữ SELinux/AppArmor ở chế độ enforcing, bật `auditd` đẩy log tập trung và kiểm tra lại cổng đang mở bằng `ss -tulnp`.",
        confidenceCheck: {
          questionEn: "Quick check: Instead of relying only on changing the SSH port from 22 to 2222, what gives much stronger protection against SSH attacks?",
          questionVi: "Kiểm tra nhanh: Thay vì chỉ đổi cổng SSH từ 22 sang 2222, biện pháp nào bảo vệ SSH mạnh hơn nhiều?",
          quickAnswerVi: "Bắt buộc dùng SSH Key (tắt PasswordAuthentication), tắt PermitRootLogin, và giới hạn IP nguồn bằng Firewall chỉ cho phép từ Management VLAN hoặc Jump Host/VPN.",
        },
      },
    },
    {
      id: "sys-l3-linux-ha-ad-repl",
      topic: "sysadmin",
      level: 3,
      round: "Senior Multi-site Architecture",
      tags: ["Nginx + Keepalived", "VRRP", "AD Replication", "LPIC-2"],
      questionEn:
        "Design a high-availability reverse proxy tier on Linux using Nginx and Keepalived (VRRP) for an internal multi-branch web portal, and explain how you avoid split-brain and keep configs synchronized.",
      questionVi:
        "Hãy thiết kế tầng Reverse Proxy có tính sẵn sàng cao (HA) trên Linux bằng Nginx và Keepalived (VRRP) cho một cổng web nội bộ nhiều chi nhánh, đồng thời giải thích cách tránh split-brain và giữ cấu hình đồng bộ giữa các node.",
      hints: [
        "2 Nginx nodes + Virtual IP (VIP) managed by Keepalived VRRP",
        "Health-check script (`vrrp_script` checking nginx process/port)",
        "Prevent split-brain: unicast VRRP, priority + weight, health checks, VLAN/firewall allow IP proto 112",
        "Config sync via Git/Ansible/rsync + `nginx -t` validation",
      ],
      expectedKeywords: [
        { label: "Keepalived VRRP Virtual IP (Master/Backup)", terms: ["keepalived", "vrrp", "vip", "virtual ip", "master", "backup", "priority"] },
        { label: "Nginx health check script triggers failover", terms: ["vrrp_script", "health", "check", "weight", "killall", "curl", "failover"] },
        { label: "Avoid split-brain & allow VRRP protocol 112/unicast", terms: ["split-brain", "split brain", "unicast", "112", "firewall", "multicast", "nopreempt"] },
        { label: "Config sync & TLS termination / backend health checks", terms: ["ansible", "git", "rsync", "sync", "upstream", "ssl", "tls", "nginx -t"] },
      ],
      mentor: {
        coreConceptVi:
          "Để làm Reverse Proxy HA không tốn chi phí bản quyền trên Linux (chuẩn bài LPIC-2), ta triển khai 2 node **Nginx** chạy song song, dùng **Keepalived (giao thức VRRP)** để nổi một **Virtual IP (VIP)** trên node MASTER. Một `vrrp_script` chạy định kỳ 2 giây/lần kiểm tra Nginx còn sống không: nếu Nginx trên MASTER chết, Keepalived tự hạ điểm priority để node BACKUP lập tức tiếp quản VIP trong vài giây. Cấu hình Nginx và SSL cert giữa 2 node nên được quản lý qua Git/Ansible (hoặc `rsync` kèm `nginx -t`) thay vì sửa tay từng máy.",
        enterpriseWhyVi:
          "Rất hữu ích cho các cổng nội bộ, ERP/WMS web portal, hay proxy nội bộ ở doanh nghiệp. Hiểu chi tiết `unicast_peer` (khi switch/firewall chặn multicast VRRP) và `nopreempt` (chống giật lật qua lại khi node cũ vừa lên) cho thấy bạn thực sự đã làm production chứ không chỉ học lý thuyết.",
        stepsVi: [
          "1. Cài Nginx trên 2 server Linux (Node A: `priority 110`, Node B: `priority 100`), cấu hình `upstream` với `max_fails` & `fail_timeout` trỏ về các backend app servers, chấm dứt TLS/HTTPS tại Nginx.",
          "2. Cài Keepalived, mở giao thức VRRP (IP protocol `112`) trên host firewall giữa 2 node; ưu tiên dùng `unicast_src_ip` / `unicast_peer` trong môi trường ảo hóa/cloud để tránh lỗi multicast gây **Split-Brain** (cả 2 node cùng tưởng mình là MASTER và giữ chung VIP!).",
          "3. Tạo `vrrp_script chk_nginx` kiểm tra tiến trình/HTTP local endpoint của Nginx; nếu fail thì trừ `weight -20` để ưu tiên rớt xuống dưới node BACKUP và chuyển VIP mượt mà; cân nhắc bật `nopreempt` để không bị giật VIP khi node hỏng vừa khởi động lại.",
          "4. Đồng bộ cấu hình & chứng chỉ TLS bằng Ansible/Git CI (hoặc script rsync + kiểm tra `nginx -t` trước khi reload) và giám sát trạng thái VIP + VRRP qua Prometheus/Zabbix.",
        ],
        commands: `# /etc/keepalived/keepalived.conf (trích đoạn trên Node A - MASTER)
vrrp_script chk_nginx {
    script "/usr/bin/curl -fsS http://127.0.0.1/healthz > /dev/null"
    interval 2
    weight -20
    fall 2
    rise 2
}

vrrp_instance VI_WEB {
    state BACKUP
    nopreempt
    interface ens192
    virtual_router_id 51
    priority 110
    unicast_src_ip 10.30.1.11
    unicast_peer { 10.30.1.12 }
    virtual_ipaddress { 10.30.1.10/24 }
    track_script { chk_nginx }
}`,
        modelAnswerEn:
          "I would deploy two active-standby Linux nodes running Nginx and Keepalived sharing a Virtual IP (VIP) via VRRP. Nginx terminates TLS and load-balances traffic across upstream app servers using passive health checks (`max_fails` and `fail_timeout`). Keepalived runs a `vrrp_script` every two seconds against a local `/healthz` endpoint—if Nginx fails on the primary, its priority drops by 20 so the backup claims the VIP automatically. To prevent split-brain, I permit IP protocol 112 between nodes, use VRRP unicast peers in virtualized networks where multicast is restricted, and configure `nopreempt` so a flapping node doesn't steal the VIP back unexpectedly. Finally, I keep Nginx configs and TLS certificates in Git and deploy via Ansible with `nginx -t` validation before reloading both nodes.",
        modelAnswerVi:
          "Tôi sẽ triển khai 2 node Linux chạy Nginx và Keepalived theo mô hình active-standby chia sẻ một Virtual IP (VIP) qua VRRP. Nginx đảm nhận chấm dứt TLS và cân bằng tải xuống các máy chủ ứng dụng phía sau kèm kiểm tra sức khỏe (`max_fails`, `fail_timeout`). Keepalived chạy `vrrp_script` mỗi 2 giây gọi endpoint `/healthz` cục bộ — nếu Nginx trên node chính chết, điểm priority giảm đi 20 để node phụ tự động tiếp quản VIP. Để tránh split-brain, tôi mở IP protocol 112 giữa hai node, dùng VRRP unicast trong môi trường ảo hóa hay chặn multicast, và đặt `nopreempt` để node chập chờn không tự cướp lại VIP gây gián đoạn. Cuối cùng, tôi quản lý cấu hình Nginx và chứng chỉ TLS trên Git và đẩy đồng bộ qua Ansible có kiểm tra `nginx -t` trước khi reload.",
        confidenceCheck: {
          questionEn: "Quick check: What IP protocol number does Keepalived VRRP use that you must allow on `firewalld`/`ufw` to prevent split-brain?",
          questionVi: "Kiểm tra nhanh: Keepalived VRRP dùng số giao thức IP (IP protocol number) nào mà bạn bắt buộc phải mở trên firewall để tránh hai node không thấy nhau (split-brain)?",
          quickAnswerVi: "IP protocol **112** (`vrrp`). Nếu firewall chặn protocol 112, cả hai node đều không nhận được quảng bá VRRP của nhau và cùng tự nâng mình lên MASTER gây trùng VIP!",
        },
      },
    },
    {
      id: "sys-l4-crisis-oom-ad-repl",
      topic: "sysadmin",
      level: 4,
      round: "High-Pressure Incident Escalation",
      tags: ["Linux OOM Killer", "AD Replication", "Root Cause", "P1 Outage"],
      questionEn:
        "At 2:00 PM, your branch ERP/WMS Linux app server repeatedly crashes with no obvious error in the app log, AND simultaneously Windows users at Branch B report they can't log in after changing their passwords at HQ. How do you triage both incidents under SLA pressure?",
      questionVi:
        "Lúc 2 giờ chiều, máy chủ Linux chạy app ERP/WMS ở chi nhánh liên tục sập mà không để lại lỗi rõ trong app log, ĐỒNG THỜI nhân viên Windows ở Chi nhánh B báo không đăng nhập được sau khi đổi mật khẩu ở trụ sở chính. Bạn sẽ xử lý đồng thời hai sự cố này dưới áp lực SLA như thế nào?",
      hints: [
        "Linux silent crash → check `dmesg -T | grep -i oom` (Kernel OOM Killer)",
        "Check memory/swap/cgroup limits (`free -h`, `vmstat`, `journalctl -k`)",
        "AD password mismatch → `repadmin /replsummary`, `repadmin /showrepl`, `dcdiag`",
        "Check VPN/DNS/RPC/Kerberos & NTP time skew between HQ PDC and Branch B DC",
      ],
      expectedKeywords: [
        { label: "Check kernel logs for Linux OOM Killer", terms: ["oom", "dmesg", "journalctl -k", "memory", "ram", "swap", "killed process"] },
        { label: "Mitigate Linux memory pressure safely", terms: ["memory", "limit", "heap", "leak", "swap", "restart", "resize", "cgroup"] },
        { label: "Diagnose AD Replication (`repadmin` / `dcdiag`)", terms: ["repadmin", "dcdiag", "replication", "đồng bộ", "pdc", "dc"] },
        { label: "Check inter-site VPN, DNS, NTP or firewall ports", terms: ["dns", "vpn", "ntp", "time", "port", "rpc", "kerberos", "site"] },
      ],
      mentor: {
        coreConceptVi:
          "Hai sự cố này kiểm tra khả năng chuyển đổi ngữ cảnh sắc bén giữa **Linux Kernel (LPIC-2)** và **Windows AD DS (Microsoft Pro Admin)**: (1) Một tiến trình Linux chết đột ngột không kịp ghi app log (nhận `SIGKILL`) 90% là do **Kernel OOM Killer** (`dmesg -T | grep -i oom`) vì tràn RAM/memory leak hoặc chạm giới hạn cgroup. (2) User đổi mật khẩu ở HQ nhưng Chi nhánh B không nhận → lỗi **AD Replication** hoặc đứt kết nối từ Branch B DC về **PDC Emulator** (vì mặc định khi DC chi nhánh xác thực sai mật khẩu, nó sẽ hỏi ngược về PDC Emulator để kiểm tra mật khẩu mới!).",
        enterpriseWhyVi:
          "Thực tế doanh nghiệp hiếm khi chỉ hỏng đúng 1 thứ gọn gàng. Kỹ sư Senior biết ưu tiên tác động kinh doanh (WMS/ERP dừng dây chuyền là P1 ưu tiên 1, AD login ở chi nhánh là P1/P2 song song) và chạy đúng lệnh chẩn đoán ngay lập tức thay vì đoán mò.",
        stepsVi: [
          "1. Ưu tiên khôi phục ngay ứng dụng ERP/WMS đang ảnh hưởng vận hành: chạy `dmesg -T | grep -iE 'oom|killed'` và `journalctl -k -n 50` để xác nhận OOM Killer.",
          "2. Kiểm tra `free -h`, `ps aux --sort=-%mem | head` xem tiến trình nào ăn RAM đột biến (ví dụ memory leak hay JVM/worker config quá cao). Trước mắt có thể khởi động lại app kèm giới hạn memory/worker hợp lý (hoặc bật thêm swap tạm thời / nâng RAM VM) để giữ SLA trong giờ làm việc.",
          "3. Song song kiểm tra AD ở Chi nhánh B: chạy `repadmin /replsummary` và `repadmin /showrepl` xem replication từ HQ về Branch B có lỗi không (`Access Denied`, `RPC server unavailable`, `DNS lookup failure`, hay lệch giờ Kerberos).",
          "4. Kiểm tra kết nối VPN & cổng AD (DNS 53, Kerberos 88, LDAP 389, RPC 135 + dynamic ports) giữa Branch B DC và HQ PDC Emulator, đồng thời chạy `dcdiag /test:dns /test:replications`.",
          "5. Khôi phục đồng bộ (`repadmin /syncall /AdeP`), xác nhận nhân viên Branch B đăng nhập được, rồi lên kế hoạch điều tra memory leak sâu hơn với đội dev/vendor ngoài giờ cao điểm.",
        ],
        commands: `# === LINUX: Bắt quả tang Kernel OOM Killer ===
dmesg -T | grep -iE "oom|killed process"
free -h
ps aux --sort=-%mem | head -n 10

# === WINDOWS AD: Kiểm tra Replication & DNS giữa HQ và Chi nhánh B ===
repadmin /replsummary
repadmin /showrepl
dcdiag /test:replications /test:dns
repadmin /syncall /AdeP`,
        modelAnswerEn:
          "Under SLA pressure, I triage both tracks methodically starting with the highest operational impact. On the Linux ERP/WMS server, a sudden crash with no application error usually means the process received `SIGKILL` from the Linux Kernel OOM Killer. I confirm immediately with `dmesg -T | grep -i oom` and inspect memory consumers using `free -h` and `ps aux --sort=-%mem`. To stabilize production quickly, I cap worker/heap memory or add temporary swap/RAM and restart cleanly, then capture metrics for a post-hours memory-leak review with the app vendor. Simultaneously, for Branch B users failing login after password resets, I check AD replication and PDC Emulator connectivity using `repadmin /replsummary`, `repadmin /showrepl`, and `dcdiag /test:dns /test:replications`—verifying inter-site VPN health, DNS resolution, NTP clock sync, and AD RPC/Kerberos firewall ports before forcing a clean sync with `repadmin /syncall /AdeP`.",
        modelAnswerVi:
          "Dưới áp lực SLA, tôi chia luồng xử lý bài bản theo mức độ ảnh hưởng vận hành. Trên máy chủ Linux ERP/WMS, tiến trình sập đột ngột không có log ứng dụng thường do nhận tín hiệu `SIGKILL` từ Kernel OOM Killer. Tôi xác nhận ngay bằng `dmesg -T | grep -i oom` và soi tiến trình ngốn RAM bằng `free -h` cùng `ps aux --sort=-%mem`. Để ổn định production nhanh, tôi giới hạn lại bộ nhớ worker/heap hoặc bổ sung tạm swap/RAM rồi khởi động lại sạch sẽ, sau đó thu thập số liệu làm việc với nhà cung cấp phần mềm ngoài giờ. Song song đó, với lỗi nhân viên Chi nhánh B không đăng nhập được sau khi đổi mật khẩu, tôi kiểm tra AD replication và kết nối về PDC Emulator bằng `repadmin /replsummary`, `repadmin /showrepl` và `dcdiag /test:dns /test:replications` — rà soát VPN liên chi nhánh, DNS, đồng bộ giờ NTP và cổng RPC/Kerberos trước khi đồng bộ lại bằng `repadmin /syncall /AdeP`.",
        confidenceCheck: {
          questionEn: "Quick check: Why does a failed password attempt at a Branch DC normally trigger a quick check against the HQ PDC Emulator?",
          questionVi: "Kiểm tra nhanh: Tại sao khi đăng nhập sai mật khẩu ở DC Chi nhánh, DC đó thường gửi truy vấn kiểm tra nhanh về PDC Emulator tại HQ?",
          quickAnswerVi: "Để tránh lỗi do độ trễ đồng bộ (replication latency): vì mọi thay đổi mật khẩu đều ưu tiên cập nhật về PDC Emulator trước, nên DC chi nhánh hỏi lại PDC để biết có phải user vừa đổi mật khẩu mới hay không!",
        },
      },
    },

    // =========================================================================
    // 4. SECURITY & ENDPOINT (security-endpoint)
    // =========================================================================
    {
      id: "sec-l1-kaspersky-basics",
      topic: "security-endpoint",
      level: 1,
      round: "HR & Technical Screen",
      tags: ["Kaspersky", "Least Privilege", "MFA", "Endpoint Policy"],
      questionEn:
        "You have deployed Kaspersky Endpoint Security in enterprise environments. What are the core components you configure in a standard corporate endpoint security policy, and why is Principle of Least Privilege important alongside antivirus?",
      questionVi:
        "Bạn đã triển khai Kaspersky Endpoint Security trong môi trường doanh nghiệp. Những thành phần cốt lõi nào bạn cấu hình trong một chính sách bảo mật endpoint chuẩn, và tại sao Nguyên tắc đặc quyền tối thiểu (Principle of Least Privilege) lại quan trọng song song với phần mềm diệt virus?",
      hints: [
        "Real-time File/Web/Mail Threat Protection + Behavior Detection",
        "Device Control (USB blocking) & Web Control + Password-protected uninstall",
        "Centralized management via Kaspersky Security Center (KSC) + auto DB updates",
        "Antivirus alone cannot stop abuses of Local Admin rights",
      ],
      expectedKeywords: [
        { label: "Core KES modules (AV, Behavior/EDR, Web/Device Control)", terms: ["device control", "usb", "web control", "behavior", "real-time", "firewall", "endpoint", "antivirus"] },
        { label: "Central management (KSC), locked policies & password protection", terms: ["ksc", "security center", "policy", "password", "lock", "uninstall", "update"] },
        { label: "Principle of Least Privilege (no Local Admin for daily users)", terms: ["least privilege", "local admin", "đặc quyền tối thiểu", "quyền tối thiểu", "admin", "standard user"] },
        { label: "Defense in depth (MFA / patching / backup)", terms: ["defense in depth", "mfa", "patch", "zero-day", "ransomware", "phishing"] },
      ],
      mentor: {
        coreConceptVi:
          "Một chính sách **Kaspersky Endpoint Security (KES)** doanh nghiệp quản trị tập trung qua **Kaspersky Security Center (KSC)** không chỉ là 'cài antivirus', mà là bộ kiểm soát đồng bộ: chống mã độc thời gian thực + phân tích hành vi (Behavior Detection chống ransomware), Web/Mail Threat Protection, **Device Control** (chặn USB trái phép, chỉ mở theo whitelist mã phần cứng), khóa cấu hình (padlock) và **đặt mật khẩu chống gỡ cài đặt (Uninstall Password)** để người dùng hay mã độc không tắt được bảo vệ. Kết hợp với **Principle of Least Privilege** (tuyệt đối không để user bình thường có quyền Local Admin) giúp chặn đứng mã độc zero-day khi AV chưa kịp có mẫu nhận diện.",
        enterpriseWhyVi:
          "Rất nhiều công ty vừa và nhỏ ở Việt Nam vẫn để nhân viên làm Local Admin nên chỉ cần 1 cú click file hóa đơn giả mạo là ransomware mã hóa sạch máy. Trả lời rõ sự kết hợp giữa KES + Least Privilege + MFA thể hiện tư duy bảo mật thực chiến.",
        stepsVi: [
          "1. Cài Network Agent + KES đồng loạt qua KSC (hoặc GPO/Intune) và phân nhóm máy theo phòng ban / Server vs Workstation.",
          "2. Khóa (lock) các thiết lập trọng yếu trong KSC Policy: File/Web/Mail Protection, Behavior Detection, Firewall, Self-Defense và mật khẩu bảo vệ gỡ cài đặt.",
          "3. Bật Device Control chặn USB lưu trữ đại trà, chỉ cấp ngoại lệ có thời hạn cho nhóm được phê duyệt.",
          "4. Kết hợp GPO/Intune tước quyền Local Admin khỏi tài khoản người dùng hàng ngày (dùng Windows LAPS quản lý mật khẩu local admin riêng cho IT).",
        ],
        commands: `# Kiểm tra nhanh danh sách tài khoản đang có quyền Local Admin trên máy Windows
net localgroup Administrators

# Kiểm tra trạng thái dịch vụ Kaspersky Network Agent & KES bằng PowerShell
Get-Service | Where-Object { $_.Name -match "klnagent|AVP" } | Select Name, Status, StartType`,
        modelAnswerEn:
          "In a standard Kaspersky Endpoint Security policy managed via Kaspersky Security Center, I enforce and lock real-time File, Web, and Mail Threat Protection, Behavior Detection for ransomware defense, Device Control to block unauthorized USB drives, scheduled database updates, and password-protected tamper/uninstall prevention. However, endpoint security software alone is never enough against zero-day threats or living-off-the-land attacks. Pairing it with the Principle of Least Privilege—removing Local Administrator rights from standard users and using separate admin accounts or LAPS—dramatically reduces blast radius, preventing malware from disabling security agents, tampering with system services, or dumping credentials.",
        modelAnswerVi:
          "Trong một chính sách Kaspersky Endpoint Security tiêu chuẩn quản trị qua Kaspersky Security Center, tôi bật và khóa cứng bảo vệ File/Web/Mail thời gian thực, Behavior Detection chống ransomware, Device Control chặn USB trái phép, lịch cập nhật cơ sở dữ liệu tự động và mật khẩu chống tắt/gỡ cài đặt. Tuy nhiên, riêng phần mềm bảo mật endpoint không bao giờ là đủ trước mã độc zero-day hay tấn công lợi dụng công cụ có sẵn của hệ thống. Kết hợp với Nguyên tắc đặc quyền tối thiểu — gỡ quyền Local Administrator khỏi người dùng thường và dùng tài khoản quản trị riêng hoặc LAPS — giúp thu nhỏ đáng kể bán kính thiệt hại, ngăn mã độc tắt agent bảo mật, can thiệp dịch vụ hệ thống hay đánh cắp mật khẩu.",
        confidenceCheck: {
          questionEn: "Quick check: Why should you ALWAYS enable password protection for modifying or uninstalling Kaspersky Endpoint Security in KSC?",
          questionVi: "Kiểm tra nhanh: Tại sao bạn LUÔN cần bật mật khẩu bảo vệ chỉnh sửa và gỡ cài đặt Kaspersky Endpoint Security trong KSC?",
          quickAnswerVi: "Để ngăn cả người dùng cố tình tắt bảo vệ lẫn kẻ tấn công/ransomware (nếu giành được quyền cao) gỡ bỏ hoặc tắt agent bảo mật trước khi mã hóa dữ liệu.",
        },
      },
    },
    {
      id: "sec-l2-kaspersky-rollout",
      topic: "security-endpoint",
      level: 2,
      round: "Junior–Mid System & Network",
      tags: ["Kaspersky KSC", "Exclusions", "WMS/ERP", "Multi-Branch"],
      questionEn:
        "While rolling out Kaspersky Endpoint Security across branches, finance and warehouse teams report that their ERP/WMS software slowed down drastically and a critical internal tool was quarantined. How do you fix this securely without weakening overall endpoint protection?",
      questionVi:
        "Khi triển khai Kaspersky Endpoint Security xuống các chi nhánh, bộ phận kế toán và kho vận báo phần mềm ERP/WMS bị chậm nghiêm trọng và một công cụ nội bộ quan trọng bị cách ly (quarantine). Bạn xử lý sự cố này một cách an toàn mà không làm suy yếu bảo mật tổng thể như thế nào?",
      hints: [
        "Verify file authenticity first (hash/VirusTotal/vendor) — never blindly exclude",
        "Use specific path + file hash / trusted executable exclusions (NOT entire C:\\ drive)",
        "Separate KSC policy/group for Finance/Warehouse or Server workloads",
        "Staged rollout (Pilot → Department → Company) + monitor KSC events",
      ],
      expectedKeywords: [
        { label: "Verify false positive first (hash/signature/vendor)", terms: ["false positive", "hash", "sha256", "verify", "signature", "virustotal", "kiểm tra", "xác minh"] },
        { label: "Granular exclusions (path/hash/process) — no broad wildcards", terms: ["exclusion", "trusted", "path", "process", "ngoại lệ", "cụ thể", "granular", "not c:"] },
        { label: "Separate policy group for department/servers", terms: ["group", "policy", "nhóm", "phòng ban", "server", "profile"] },
        { label: "Restore from quarantine & pilot testing", terms: ["quarantine", "restore", "pilot", "test", "ksc", "event", "monitor"] },
      ],
      mentor: {
        coreConceptVi:
          "Đây là tình huống thực tế 100% ở mọi công ty có phần mềm kế toán (MISA, SAP, FAST) hay kho vận WMS! Bẫy chết người là vì sợ bị kêu ca mà tắt luôn Real-Time Protection hoặc exclude cả ổ `C:\\` — tạo cửa hậu cực lớn cho mã độc. Cách làm chuẩn bảo mật là: **Xác minh dương tính giả (False Positive) trước → Tạo nhóm chính sách riêng trong KSC → Thêm ngoại lệ siêu hẹp (chỉ đúng đường dẫn/hash/chữ ký số và đúng tiến trình tin cậy) → Khôi phục file và kiểm tra lại hiệu năng**.",
        enterpriseWhyVi:
          "Thành có cả kinh nghiệm WMS Go-Live tại Linfox lẫn triển khai Kaspersky Endpoint Security — câu trả lời này cho thấy bạn cân bằng rất tốt giữa **Security** và **Business Continuity (Vận hành kinh doanh)**.",
        stepsVi: [
          "1. Kiểm tra nhật ký KSC (Threat Events) để xem chính xác file nào bị cách ly, đường dẫn ở đâu, và module nào gây chậm (thường là File Threat Protection quét đi quét lại file database/temp của ERP/WMS).",
          "2. Xác minh tệp bị cách ly thực sự là **False Positive** (đối chiếu SHA-256 hash với bộ cài gốc từ nhà cung cấp, kiểm tra chữ ký số, quét lại trên Kaspersky OpenTIP/VirusTotal).",
          "3. Tạo một **Administration Group / Policy Profile riêng** cho nhóm máy Finance/Warehouse thay vì nới lỏng chính sách cho toàn công ty.",
          "4. Cấu hình **Trusted Zone (Exclusions)** thật chặt: chỉ loại trừ đúng đường dẫn thư mục cài đặt/file DB được nhà cung cấp khuyến nghị hoặc Trusted Application theo đường dẫn + hash (tuyệt đối không loại trừ `C:\\Users\\*\\Downloads` hay `%TEMP%` chung chung).",
          "5. Khôi phục tệp từ Quarantine trên 2–3 máy pilot, đo lại tốc độ ERP/WMS, xác nhận ổn rồi mới đẩy policy sang toàn bộ nhóm kho/kế toán và ghi tài liệu thay đổi.",
        ],
        commands: `# Kiểm tra SHA-256 hash của file ứng dụng nội bộ để xác minh với vendor
Get-FileHash -Path "C:\\Program Files\\WMSClient\\wms_sync.exe" -Algorithm SHA256

# Kiểm tra tiến trình đọc/ghi đĩa nhiều nhất khi chạy ERP/WMS
Get-Process | Sort-Object CPU -Descending | Select-Object -First 10 Name, CPU, WorkingSet`,
        modelAnswerEn:
          "First, I never disable protection globally or add broad folder exclusions. I inspect the Kaspersky Security Center event log to identify the exact quarantined file and see which scanning component is causing I/O overhead on the ERP/WMS client. Next, I verify the quarantined tool is genuinely a false positive by checking its SHA-256 hash and digital signature against the official vendor package. Once verified, I create a dedicated KSC policy group—or policy profile—for the warehouse and finance endpoints so other departments remain tightly locked down. Inside that policy, I add narrow, vendor-recommended exclusions scoped to specific trusted executable hashes and database file paths, avoiding risky directories like `Downloads` or user `Temp`. Finally, I restore the file, validate performance on a small pilot group, document the exception with an expiration review date, and roll it out to the affected teams.",
        modelAnswerVi:
          "Trước tiên, tôi không bao giờ tắt bảo vệ diện rộng hay thêm ngoại lệ cho cả thư mục lớn. Tôi kiểm tra event log trên Kaspersky Security Center để biết chính xác tệp nào bị cách ly và module quét nào đang gây nghẽn I/O cho phần mềm ERP/WMS. Tiếp theo, tôi xác minh công cụ bị cách ly thực sự là báo động giả bằng cách đối chiếu mã băm SHA-256 và chữ ký số với bộ cài gốc của nhà cung cấp. Sau khi chắc chắn an toàn, tôi tạo một nhóm chính sách KSC riêng cho máy kế toán và kho vận để không làm lỏng bảo mật của các phòng ban khác. Trong chính sách đó, tôi chỉ thêm ngoại lệ hẹp theo khuyến nghị hãng dựa trên hash của file thực thi và đường dẫn file dữ liệu cụ thể, tránh các thư mục nguy hiểm như `Downloads` hay `Temp`. Cuối cùng, tôi khôi phục tệp, đo thử hiệu năng trên nhóm pilot nhỏ, ghi nhận tài liệu kèm lịch rà soát định kỳ rồi mới áp dụng cho nhóm liên quan.",
        confidenceCheck: {
          questionEn: "Quick check: Why is excluding `C:\\Users\\*\\AppData\\Local\\Temp` in an antivirus policy a major security risk?",
          questionVi: "Kiểm tra nhanh: Tại sao việc thêm `C:\\Users\\*\\AppData\\Local\\Temp` vào danh sách loại trừ (exclusion) của antivirus lại là rủi ro bảo mật cực lớn?",
          quickAnswerVi: "Vì đây là thư mục mà mọi user thường đều có quyền ghi và thực thi, đồng thời là nơi phổ biến nhất mà mã độc/phishing payload tự giải nén và chạy!",
        },
      },
    },
    {
      id: "sec-l2-segmentation-fortigate",
      topic: "security-endpoint",
      level: 2,
      round: "Junior–Mid System & Network",
      tags: ["Network Segmentation", "FortiGate IPS", "SSL Inspection", "VLAN Security"],
      questionEn:
        "How do you design network segmentation across Corporate Users, Servers, Management, IoT/Cameras, and Guest Wi-Fi on FortiGate and switches, and what trade-offs do you consider before enabling Deep SSL Inspection?",
      questionVi:
        "Bạn thiết kế phân tách mạng (Network Segmentation) giữa Người dùng công ty, Máy chủ, Mạng quản trị, IoT/Camera và Guest Wi-Fi trên FortiGate cùng switch như thế nào, và bạn cân nhắc những đánh đổi gì trước khi bật Deep SSL Inspection?",
      hints: [
        "Dedicated VLANs + FortiGate Zones + Least-privilege inter-VLAN rules",
        "Isolate IoT/Cameras (no Internet or strict outbound) & Guest (Internet-only + Client Isolation)",
        "Management VLAN restricted to IT Admin jump host / MFA VPN",
        "Deep SSL Inspection: inspects encrypted threats vs CA cert deployment, cert-pinned apps, CPU load, privacy",
      ],
      expectedKeywords: [
        { label: "Separate VLANs / Zones for Corp, Server, Mgmt, IoT, Guest", terms: ["vlan", "zone", "guest", "iot", "camera", "management", "server", "segment"] },
        { label: "Strict firewall policies (Guest internet-only, Mgmt restricted)", terms: ["policy", "restrict", "isolate", "internet", "deny", "chặn", "cô lập"] },
        { label: "Deep SSL Inspection requires pushing FortiGate CA cert", terms: ["ca", "certificate", "cert", "gpo", "intune", "trust", "chứng chỉ"] },
        { label: "Trade-offs: cert pinning, CPU performance, privacy/banking exemptions", terms: ["pinning", "cpu", "performance", "banking", "privacy", "exempt", "bypass", "hiệu năng"] },
      ],
      mentor: {
        coreConceptVi:
          "**Network Segmentation** là lá chắn ngăn kẻ tấn công di chuyển ngang (lateral movement): mỗi nhóm thiết bị có mức độ tin cậy khác nhau phải nằm ở VLAN/Zone riêng đi qua FortiGate. Còn **Deep SSL Inspection** giải mã lưu lượng HTTPS để IPS/AV/Web Filter 'nhìn thấy' mã độc ẩn trong kết nối mã hóa — rất mạnh nhưng có 4 đánh đổi lớn phải tính kỹ trước khi bật: (1) phải đẩy Root CA của FortiGate xuống mọi máy qua GPO/Intune kẻo trình duyệt báo lỗi đỏ; (2) làm gãy các app dùng **Certificate Pinning** (như Windows Update, Teams, OneDrive, app ngân hàng); (3) tăng tải CPU FortiGate; và (4) cần miễn trừ (exempt) website ngân hàng/y tế vì quyền riêng tư.",
        enterpriseWhyVi:
          "Kết hợp hiểu biết về Switch VLAN (Cisco/Aruba/Ruijie) với NGFW FortiGate (IPS, Web Filter, Deep SSL Inspection) là điểm mạnh đặc trưng của một System & Network Engineer toàn diện.",
        stepsVi: [
          "1. Quy hoạch VLAN tách biệt: Corp Users, Servers/DC, IT Management (Switch/AP/iDRAC/FortiGate admin), IoT/CCTV, và Guest Wi-Fi.",
          "2. Áp policy tối thiểu trên FortiGate: Guest chỉ ra Internet (bật Client Isolation trên Wi-Fi); IoT/CCTV chỉ nói chuyện được với NVR/Server giám sát; Management chỉ nhận truy cập từ Jump Host hoặc Admin SSL-VPN có MFA.",
          "3. Trước khi bật Deep SSL Inspection: phân phối chứng chỉ CA nội bộ qua GPO/Intune cho máy công ty (chỉ bật Certificate Inspection cho Guest/BYOD không cài được CA).",
          "4. Tạo danh sách Exemption cho các nhóm Banking/Finance/Healthcare và các domain Microsoft 365 / app bị certificate pinning, theo dõi CPU/RAM FortiGate bằng `get system performance status` rồi bật theo nhóm pilot.",
        ],
        commands: `# Kiểm tra tải CPU/Memory của FortiGate trước & sau khi bật UTM/SSL Inspection
get system performance status
diagnose sys top 2 20

# Kiểm tra các thống kê IPS / SSL Proxy
diagnose ips session status`,
        modelAnswerEn:
          "I segment the network into dedicated VLANs and FortiGate zones by trust level: Corporate Users, Servers, Management, IoT/CCTV, and Guest Wi-Fi. Guest traffic gets client isolation and Internet-only access; IoT and cameras can only reach their NVR with no outbound Internet; and the Management VLAN is reachable strictly from an IT jump host or MFA-protected VPN, with IPS and Web Filtering enforced on user-to-Internet and user-to-server policies. Before enabling Deep SSL Inspection, I weigh four key trade-offs: deploying the FortiGate CA certificate via GPO or Intune to managed devices (leaving Guest/BYOD on Certificate Inspection only), exempting banking/healthcare sites for privacy, bypassing certificate-pinned apps like Microsoft 365 endpoints so they don't break, and validating FortiGate CPU headroom during a staged pilot.",
        modelAnswerVi:
          "Tôi phân tách mạng thành các VLAN và FortiGate Zone riêng theo mức độ tin cậy: Người dùng công ty, Máy chủ, Quản trị (Management), IoT/Camera và Guest Wi-Fi. Mạng Guest được bật client isolation và chỉ cho ra Internet; IoT/Camera chỉ được kết nối tới đầu ghi NVR và chặn đi Internet; còn Management VLAN chỉ nhận truy cập từ jump host IT hoặc VPN có MFA, kết hợp IPS và Web Filter cho các luồng quan trọng. Trước khi bật Deep SSL Inspection, tôi cân nhắc 4 đánh đổi chính: phải đẩy chứng chỉ CA của FortiGate qua GPO/Intune xuống máy công ty (còn Guest/BYOD chỉ dùng Certificate Inspection), miễn trừ các trang ngân hàng/y tế vì quyền riêng tư, tạo ngoại lệ cho các ứng dụng có certificate pinning như Microsoft 365 để không bị lỗi kết nối, và đo tải CPU FortiGate qua giai đoạn pilot.",
        confidenceCheck: {
          questionEn: "Quick check: What happens if you enable Deep SSL Inspection on a Guest Wi-Fi policy where you cannot push your corporate CA certificate?",
          questionVi: "Kiểm tra nhanh: Điều gì xảy ra nếu bạn bật Deep SSL Inspection trên policy của Guest Wi-Fi — nơi bạn không thể cài chứng chỉ CA công ty lên máy khách?",
          quickAnswerVi: "Mọi trình duyệt của khách sẽ báo lỗi chứng chỉ không tin cậy (SSL Certificate Warning / Untrusted CA) trên tất cả các trang HTTPS! Do đó mạng Guest/BYOD chỉ nên dùng Certificate Inspection.",
        },
      },
    },
    {
      id: "sec-l3-patch-compliance",
      topic: "security-endpoint",
      level: 3,
      round: "Senior Multi-site Architecture",
      tags: ["Patch Management", "Intune", "Compliance", "Vulnerability Mgmt"],
      questionEn:
        "How would you design an end-to-end monthly Patch Management and Endpoint Compliance lifecycle across Windows workstations, Windows Servers, Linux servers, and FortiGate network appliances across multiple branches?",
      questionVi:
        "Bạn sẽ thiết kế quy trình quản lý bản vá (Patch Management) và tuân thủ bảo mật endpoint hàng tháng cho toàn bộ máy trạm Windows, Windows Server, Linux Server và thiết bị mạng FortiGate ở nhiều chi nhánh như thế nào?",
      hints: [
        "Asset inventory + CVE severity SLA (Critical/Zero-day vs Monthly)",
        "Deployment Rings: Ring 0 IT Pilot → Ring 1 Early Adopters → Ring 2 Broad Prod",
        "Tools: Windows Update for Business/Intune, WSUS/KSC, Ansible/unattended-upgrades, FortiManager/maintenance windows",
        "Pre-patch backups/snapshots, rollback plan, and compliance reporting",
      ],
      expectedKeywords: [
        { label: "Ring-based phased rollout (IT Pilot → Broad)", terms: ["ring", "pilot", "phased", "staged", "test", "nhóm thử nghiệm", "giai đoạn"] },
        { label: "Platform-specific tooling (Intune/WUfB, Ansible, FortiGate)", terms: ["intune", "wsus", "wufb", "ansible", "ksc", "fortimanager", "firmware"] },
        { label: "Backup / snapshot & rollback plan before patching", terms: ["backup", "snapshot", "rollback", "khôi phục", "downtime", "maintenance"] },
        { label: "Emergency zero-day SLA & compliance dashboard/audit", terms: ["zero-day", "cve", "sla", "critical", "compliance", "report", "audit", "48", "72"] },
      ],
      mentor: {
        coreConceptVi:
          "Patch Management chuyên nghiệp không phải là 'cuối tháng bấm Update tất cả', mà là một **vòng đời có kiểm soát theo Ring (Phased Rings)** kết hợp **SLA theo mức độ CVE** (ví dụ Critical/Zero-day trên Firewall internet-facing vá trong 24–72 giờ, bản vá định kỳ hàng tháng theo Patch Tuesday). Mọi thiết bị mạng (FortiGate) và Server đều bắt buộc có **backup config / VM snapshot** và kế hoạch rollback trước khi nâng cấp.",
        enterpriseWhyVi:
          "Vá lỗi chậm thì bị hack (nhất là lỗ hổng SSL-VPN trên thiết bị biên), còn vá ẩu không test thì sập hệ thống sản xuất. Trả lời rõ quy trình Ring + Snapshot + Compliance Report thể hiện tư duy vận hành chuẩn doanh nghiệp lớn.",
        stepsVi: [
          "1. **Kiểm kê & Phân loại SLA**: Duy trì danh sách tài sản đầy đủ (Intune, KSC, CMDB). Đặt SLA rõ: Critical/Exposed CVE vá trong 24–72h; High trong 7–14 ngày; bản vá định kỳ hàng tháng.",
          "2. **Máy trạm Windows**: Dùng Microsoft Intune (Windows Update for Business) chia 3 Ring: Ring 0 (IT — 0 ngày delay), Ring 1 (10% pilot các phòng ban — delay 5 ngày), Ring 2 (Toàn công ty — delay 10 ngày) kèm deadline tự khởi động lại ngoài giờ.",
          "3. **Windows/Linux Server**: Vá theo lịch bảo trì cuối tuần, luôn chụp VM Snapshot & backup trước, đẩy qua WSUS/Azure Arc hoặc Ansible playbook theo đợt (vá DC phụ/node phụ trước, xác minh OK mới vá node chính).",
          "4. **FortiGate & Switch**: Đọc kỹ Release Notes & Upgrade Path chính hãng (không bao giờ nhảy cóc firmware!), backup file cấu hình mã hóa ra ngoài, nâng cấp trên cụm HA (FortiGate tự nâng con phụ trước rồi failover sang nâng con chính).",
          "5. **Đo lường Compliance**: Xuất báo cáo hàng tháng (mục tiêu ≥95% thiết bị đạt chuẩn trong 14 ngày), xử lý các máy offline/bị lỗi bản vá và gắn điều kiện OS version tối thiểu vào Intune Compliance.",
        ],
        commands: `# Ví dụ kiểm tra nhanh bản vá Windows gần nhất qua PowerShell
Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 5

# Ví dụ kiểm tra cập nhật bảo mật đang chờ trên Ubuntu/Debian
apt list --upgradable 2>/dev/null | grep -i security

# Backup cấu hình FortiGate trước khi nâng cấp firmware (CLI)
execute backup config tftp fg-hq-pre-upgrade.conf 10.99.0.50`,
        modelAnswerEn:
          "I run patch management as a risk-based, ring-deployed lifecycle rather than an ad-hoc update. First, we maintain an accurate inventory and clear SLAs—emergency patching within 24 to 72 hours for actively exploited CVEs on internet-facing FortiGates, and a monthly cadence after Patch Tuesday for routine updates. For Windows endpoints, I use Intune Windows Update for Business with three rings: IT pilot on Day 0, a 10% cross-department pilot on Day 5, and company-wide rollout on Day 10. For Windows and Linux servers, we schedule weekend maintenance windows, always take backups and snapshots first, and patch standby or secondary nodes before primaries using WSUS or Ansible. For FortiGates, I verify the official upgrade path and release notes, take an off-box config backup, and leverage HA hitless upgrades. Finally, we track compliance against a 95% target and tie OS baselines into Intune Conditional Access.",
        modelAnswerVi:
          "Tôi vận hành quản lý bản vá theo vòng đời phân tầng rủi ro chứ không cập nhật tự phát. Trước tiên, chúng tôi duy trì danh sách tài sản chuẩn xác cùng SLA rõ ràng — vá khẩn cấp trong 24–72 giờ với lỗ hổng đang bị khai thác trên FortiGate biên, và chu kỳ hàng tháng sau Patch Tuesday cho bản vá định kỳ. Với máy trạm Windows, tôi dùng Intune Windows Update for Business chia 3 vòng: IT thử nghiệm Ngày 0, nhóm pilot 10% các phòng ban Ngày 5, và diện rộng toàn công ty Ngày 10. Với máy chủ Windows và Linux, tôi lên lịch bảo trì cuối tuần, luôn backup và chụp snapshot trước, và vá node dự phòng trước khi vá node chính bằng WSUS hoặc Ansible. Với FortiGate, tôi luôn đối chiếu đúng Upgrade Path và Release Notes, sao lưu cấu hình ra ngoài và tận dụng cơ chế nâng cấp cuốn chiếu trên cụm HA. Cuối cùng, tôi báo cáo tỷ lệ tuân thủ với mục tiêu trên 95% và liên kết chuẩn phiên bản OS vào Intune Compliance.",
        confidenceCheck: {
          questionEn: "Quick check: Why should you ALWAYS check the official FortiGate Upgrade Path tool before upgrading FortiOS?",
          questionVi: "Kiểm tra nhanh: Tại sao bạn LUÔN phải kiểm tra bảng FortiGate Upgrade Path chính hãng trước khi nâng cấp FortiOS?",
          quickAnswerVi: "Vì nhảy cóc trực tiếp quá nhiều phiên bản có thể làm hỏng cú pháp cấu hình (config loss) khi FortiOS chuyển đổi cấu trúc lệnh, gây mất VPN/Firewall policy sau khi reboot!",
        },
      },
    },
    {
      id: "sec-l4-crisis-ransomware",
      topic: "security-endpoint",
      level: 4,
      round: "High-Pressure Incident Escalation",
      tags: ["Ransomware", "Incident Response", "Containment", "AD & FortiGate"],
      questionEn:
        "At 11:15 AM, Kaspersky Security Center alerts on abnormal file encryption behavior on a finance PC at Branch C, and the user says shared drive files are turning into `.locked` extensions. Walk me through your immediate containment, investigation, and recovery actions.",
      questionVi:
        "Lúc 11h15 sáng, Kaspersky Security Center báo động hành vi mã hóa tệp bất thường trên một máy kế toán ở Chi nhánh C, và nhân viên báo các tệp trên ổ đĩa dùng chung (shared drive) đang bị đổi đuôi thành `.locked`. Hãy trình bày các bước cô lập khẩn cấp, điều tra và khôi phục của bạn.",
      hints: [
        "Contain FIRST: network-isolate endpoint (KSC/unplug LAN/Wi-Fi) — DO NOT power off (preserve RAM)",
        "Protect File Server & Backups immediately + block SMB/C2 on FortiGate",
        "Contain Identity: disable compromised AD user, revoke M365 sessions, check lateral movement",
        "Eradicate, wipe/reimage, verify clean immutable/offline backup before restoring",
      ],
      expectedKeywords: [
        { label: "Immediate network isolation (keep powered on for forensics)", terms: ["isolate", "network", "unplug", "cô lập", "rút dây", "ksc", "don't power off", "ram"] },
        { label: "Protect File Server, AD accounts & revoke sessions", terms: ["file server", "smb", "disable", "account", "revoke", "session", "backup", "immutable"] },
        { label: "Block C2 / lateral movement on FortiGate & hunt IoCs", terms: ["fortigate", "c2", "ioc", "hash", "ip", "domain", "lateral", "vpn", "vlan"] },
        { label: "Wipe/reimage & restore from verified clean backup + RCA", terms: ["reimage", "wipe", "restore", "clean backup", "postmortem", "rca", "khôi phục"] },
      ],
      mentor: {
        coreConceptVi:
          "Khi xảy ra nghi vấn **Ransomware** đang mã hóa cả ổ mạng dùng chung, mỗi giây đều quý giá! Quy trình chuẩn NIST Incident Response (Containment → Eradication → Recovery) đòi hỏi: **Cô lập mạng ngay lập tức** (ngắt mạng máy nhiễm qua KSC Network Isolation hoặc rút dây mạng/tắt Wi-Fi, **không tắt nguồn** để giữ bằng chứng trong RAM nếu cần điều tra), đồng thời **bảo vệ File Server & Backup** ngay lập tức (ngắt share SMB hoặc khóa tài khoản user bị nhiễm để chặn mã hóa lan rộng) và **chặn C2/di chuyển ngang** trên FortiGate!",
        enterpriseWhyVi:
          "Câu hỏi này là bài kiểm tra đỉnh cao cho System & Network Engineer vì nó kết hợp toàn bộ kiến thức của Thành: Kaspersky KSC, Active Directory/M365, Windows File Server/Backup, và FortiGate Firewall/VPN.",
        stepsVi: [
          "1. **Cô lập tức thì (0–5 phút)**: Cô lập mạng máy kế toán qua Kaspersky Security Center (hoặc gọi IT/user rút ngay cáp mạng & tắt Wi-Fi — giữ nguyên nguồn máy). Đồng thời vô hiệu hóa tài khoản AD của user đó, thu hồi toàn bộ phiên M365 (`Revoke-MgUserSignInSession`), và tạm dừng chia sẻ SMB hoặc cô lập kết nối từ Branch C tới File Server nếu mã hóa vẫn tiếp diễn.",
          "2. **Bảo vệ Backup & Khoanh vùng lan rộng (5–20 phút)**: Xác minh ngay kho Backup (Immutable / Offline / 3-2-1) còn nguyên vẹn và cách ly quyền truy cập. Kiểm tra KSC, AD Security Logs (Event 4624/4625/4768), và FortiGate Traffic Logs xem có máy nào khác ở Chi nhánh C hay qua VPN bị lây ngang (SMB 445, RDP 3389, PsExec) hoặc đang gọi ra IP/Domain C2 không.",
          "3. **Chặn IoC trên toàn hệ thống**: Block ngay IP/Domain C2 trên toàn bộ FortiGate các chi nhánh, chặn file hash mã độc trên KSC toàn công ty, và kích hoạt quét sâu các máy cùng VLAN Chi nhánh C.",
          "4. **Diệt tận gốc & Khôi phục an toàn**: Không bao giờ tin tưởng 'quét sạch' máy đã dính ransomware — tiến hành wipe/reimage sạch máy trạm. Nếu phát hiện lộ tài khoản Domain Admin, bắt buộc reset mật khẩu `krbtgt` 2 lần cách nhau ít nhất 10 giờ. Khôi phục dữ liệu File Server từ bản backup sạch gần nhất trước thời điểm lây nhiễm vào môi trường sạch và kiểm tra toàn vẹn.",
          "5. **Báo cáo & Củng cố**: Thực hiện báo cáo sự cố cho ban lãnh đạo, tìm điểm xâm nhập ban đầu (email phishing, USB, hay lỗ hổng RDP/VPN) và siết chặt lại bảo mật (tắt SMBv1, hạn chế quyền ghi ổ share, thêm Immutable Backup).",
        ],
        commands: `# 1. Khóa ngay tài khoản AD bị nhiễm và ngắt phiên SMB đang mở trên File Server
Disable-ADAccount -Identity "ketoan.c"
Get-SmbSession | Where-Object { $_.ClientUserName -like "*ketoan.c*" } | Close-SmbSession -Force

# 2. Thu hồi ngay tất cả phiên đăng nhập Microsoft 365 / Entra ID
Revoke-MgUserSignInSession -UserId "ketoan.c@company.com"

# 3. Kiểm tra phiên kết nối nghi vấn từ IP máy nhiễm trên FortiGate CLI
diagnose sys session filter src 10.30.5.42
diagnose sys session list`,
        modelAnswerEn:
          "With active encryption hitting a shared drive, my first priority is rapid containment within minutes. I immediately network-isolate the finance PC via Kaspersky Security Center—or have the user unplug Ethernet and disable Wi-Fi—while keeping the machine powered on to preserve volatile forensic artifacts. Simultaneously, I disable the compromised AD account, force-close its active SMB sessions on the file server, revoke all Entra ID/M365 sessions, and confirm our offline or immutable backups are untouched. Next, I hunt for lateral movement and command-and-control traffic across FortiGate logs, KSC alerts, and AD logs—blocking any C2 IPs, domains, or malware hashes across every branch and checking SMB/RDP activity on Branch C's VLAN. For recovery, we wipe and reimage affected endpoints rather than trusting cleanup, reset `krbtgt` twice if any privileged credential exposure is suspected, restore shared drive data from the last verified clean backup, and complete a full RCA addressing the initial entry vector.",
        modelAnswerVi:
          "Khi quá trình mã hóa đang diễn ra trên ổ dùng chung, ưu tiên số một của tôi là cô lập tức thì trong vài phút. Tôi lập tức cách ly mạng máy kế toán qua Kaspersky Security Center — hoặc yêu cầu rút dây mạng và tắt Wi-Fi ngay — nhưng giữ máy bật nguồn để bảo toàn dữ liệu điều tra trên RAM. Song song đó, tôi vô hiệu hóa tài khoản AD bị nhiễm, đóng cưỡng bức các phiên SMB đang mở trên File Server, thu hồi toàn bộ phiên Entra ID/M365, và xác nhận bản backup offline/immutable vẫn an toàn. Tiếp theo, tôi truy vết di chuyển ngang và kết nối C2 qua log FortiGate, cảnh báo KSC và log AD — chặn ngay IP/domain C2 cùng mã hash mã độc trên toàn bộ chi nhánh và rà soát lưu lượng SMB/RDP trong VLAN Chi nhánh C. Khi khôi phục, tôi cài lại sạch máy nhiễm thay vì chỉ quét diệt, đổi mật khẩu `krbtgt` hai lần nếu nghi ngờ lộ tài khoản đặc quyền, khôi phục ổ đĩa chung từ bản backup sạch gần nhất, rồi hoàn thiện báo cáo RCA bịt kín lỗ hổng xâm nhập ban đầu.",
        confidenceCheck: {
          questionEn: "Quick check: Why do incident responders prefer unplugging the network cable instead of immediately pulling the power cord on a ransomware-infected PC?",
          questionVi: "Kiểm tra nhanh: Tại sao đội ứng cứu sự cố thường ưu tiên rút dây mạng thay vì rút ngay dây nguồn khi phát hiện máy tính dính ransomware?",
          quickAnswerVi: "Rút dây mạng ngắt ngay khả năng lây lan sang File Server/máy khác và cắt kết nối C2, trong khi giữ máy bật giúp bảo toàn bằng chứng điều tra trong RAM (tiến trình độc hại, khóa hoặc địa chỉ C2 chưa kịp ghi ra đĩa).",
        },
      },
    },

    // =========================================================================
    // 5. BEHAVIORAL / CAREER (behavioral)
    // =========================================================================
    {
      id: "beh-l1-self-intro",
      topic: "behavioral",
      level: 1,
      round: "HR & Technical Screen",
      tags: ["Self Introduction", "Career Journey", "English Fluency", "VNTT"],
      questionEn:
        "Tell me about yourself and your journey into System & Network Engineering, highlighting your current role at VNTT and the projects you're most proud of.",
      questionVi:
        "Hãy giới thiệu về bản thân bạn và hành trình đến với nghề System & Network Engineer, nhấn mạnh vai trò hiện tại ở VNTT cùng những dự án bạn tự hào nhất.",
      hints: [
        "Present → Past → Future formula (60–90 seconds)",
        "VNTT multi-branch SysNet Engineer (04/2026–Present)",
        "Progression: Linfox WMS Go-Live → Srithai → Sunflower Media → VNTT",
        "Highlight M365 400+ mailbox migration + FortiGate/Cisco/Aruba/Ruijie + 2026 certs",
      ],
      expectedKeywords: [
        { label: "Current role at VNTT (multi-branch SysNet)", terms: ["vntt", "system", "network", "branch", "chi nhánh", "infrastructure", "hạ tầng"] },
        { label: "Clear career progression (Linfox/Srithai/Sunflower)", terms: ["sunflower", "srithai", "linfox", "wms", "experience", "kinh nghiệm", "thủ dầu một", "university"] },
        { label: "Signature achievements (M365 400+, AD, FortiGate/Cisco, Kaspersky)", terms: ["400", "mdaemon", "exchange", "m365", "fortigate", "cisco", "aruba", "ruijie", "kaspersky", "active directory", "intune"] },
        { label: "Continuous learning (2026 certs & future goal)", terms: ["ccna", "lpic", "linux", "microsoft", "cert", "english", "goal", "grow", "senior"] },
      ],
      mentor: {
        coreConceptVi:
          "Câu hỏi mở màn 'Tell me about yourself' nên kéo dài gọn gàng **60–90 giây** theo công thức **Present → Past → Future** (Hiện tại đang làm gì → Hành trình & thành tích nổi bật → Định hướng sắp tới). Tránh đọc thuộc lòng CV theo kiểu liệt kê ngày tháng khô khan; hãy kể như một câu chuyện phát triển liên tục từ IT Support lên System & Network Engineer quản trị hạ tầng đa chi nhánh!",
        enterpriseWhyVi:
          "Ấn tượng 90 giây đầu quyết định giọng điệu cả buổi phỏng vấn tiếng Anh. Thành có hành trình thăng tiến rất đẹp (Linfox → Srithai → Sunflower Media → VNTT) kèm 4 chứng chỉ nền tảng cực chất trong năm 2026 (CCNA, Microsoft Pro Admin, Linux SysAdmin, LPIC-2) — chỉ cần gom thành 3 ý mạch lạc là cực kỳ thuyết phục!",
        stepsVi: [
          "1. **Present (20s)**: Giới thiệu tên Nguyễn Viết Thành, hiện là System & Network Engineer tại VNTT (TP.HCM), trực tiếp vận hành hạ tầng IT đa chi nhánh.",
          "2. **Past & Key Impact (45s)**: Tốt nghiệp Kỹ sư CNTT ĐH Thủ Dầu Một; đi lên từ thực tập hỗ trợ Go-Live hệ thống WMS tại Linfox Logistics, đến IT Support & Network tại Srithai và Sunflower Media. Điểm nhấn là dự án migrate hơn 400 mailbox từ MDaemon sang Exchange Online kèm Hybrid Entra ID & Intune với downtime tối thiểu, xây dựng mạng đa hãng Cisco/Aruba/Ruijie/FortiGate và triển khai Kaspersky Endpoint Security.",
          "3. **Future & Growth (20s)**: Vừa củng cố sâu nền tảng với CCNA, Microsoft Pro Administrator, Linux SysAdmin và LPIC-2 (2026), đồng thời rèn luyện tiếng Anh kỹ thuật để sẵn sàng đảm nhận những hệ thống phức tạp và môi trường chuyên nghiệp hơn.",
        ],
        commands: `# Cấu trúc 90 giây vàng (Present -> Past -> Future):
[0:00 - 0:20] Present : Role at VNTT + Multi-branch SysNet scope
[0:20 - 1:05] Past    : Linfox/Srithai/Sunflower + M365 400+ migration + Network/AD/Kaspersky
[1:05 - 1:30] Future  : 2026 Certs (CCNA, MS Pro, LPIC-2) + value you bring to this role`,
        modelAnswerEn:
          "Hi, I'm Nguyễn Viết Thành, a System and Network Engineer based in Ho Chi Minh City. Currently, I work at VNTT managing multi-branch enterprise IT infrastructure across networking, systems, and security. I hold a B.Eng. in Information Technology from Thủ Dầu Một University and grew step by step from supporting a WMS Go-Live as an intern at Linfox Logistics, to hands-on network and systems roles at Srithai Vietnam and Sunflower Media. One project I'm especially proud of is migrating over 400 mailboxes from MDaemon to Exchange Online with minimal downtime while implementing Hybrid Entra ID and Microsoft Intune. Alongside Microsoft 365 and Active Directory, I operate Cisco, Aruba, Ruijie, and FortiGate networks and Kaspersky Endpoint Security. To deepen my skills further, I recently earned my CCNA, Microsoft Pro Administrator, Linux System Administrator, and LPIC-2 certifications, and I'm excited to bring this full-stack infrastructure experience to a challenging team.",
        modelAnswerVi:
          "Xin chào, tôi là Nguyễn Viết Thành, một System & Network Engineer tại TP. Hồ Chí Minh. Hiện tại tôi làm việc tại VNTT, quản trị hạ tầng CNTT doanh nghiệp đa chi nhánh gồm mạng, hệ thống và bảo mật. Tôi tốt nghiệp Kỹ sư CNTT Đại học Thủ Dầu Một và phát triển từng bước từ thực tập sinh hỗ trợ Go-Live hệ thống WMS tại Linfox Logistics, đến các vai trò vận hành mạng và hệ thống tại Srithai Việt Nam và Sunflower Media. Một dự án tôi rất tự hào là migrate hơn 400 mailbox từ MDaemon sang Exchange Online với thời gian gián đoạn tối thiểu, đồng thời triển khai Hybrid Entra ID và Microsoft Intune. Bên cạnh M365 và Active Directory, tôi vận hành hệ thống mạng Cisco, Aruba, Ruijie, FortiGate và Kaspersky Endpoint Security. Để nâng cao chuyên môn sâu hơn, tôi vừa hoàn thành các chứng chỉ CCNA, Microsoft Pro Administrator, Linux System Administrator và LPIC-2, và rất mong muốn đóng góp kinh nghiệm hạ tầng toàn diện này vào một đội ngũ giàu thử thách.",
        confidenceCheck: {
          questionEn: "Quick check: Try summarizing your proudest project in just ONE punchy English sentence using numbers!",
          questionVi: "Kiểm tra nhanh: Hãy thử tóm tắt dự án bạn tự hào nhất chỉ trong MỘT câu tiếng Anh thật súc tích có kèm con số!",
          quickAnswerVi: "Ví dụ mẫu: \"I successfully migrated over 400 mailboxes from MDaemon to Exchange Online with near-zero business disruption while setting up Hybrid Entra ID and Intune.\"",
        },
      },
    },
    {
      id: "beh-l2-star-migration",
      topic: "behavioral",
      level: 2,
      round: "Junior–Mid System & Network",
      tags: ["STAR Method", "M365 Migration", "Problem Solving", "English Delivery"],
      questionEn:
        "Using the STAR method (Situation, Task, Action, Result), tell me about the most challenging technical migration or infrastructure upgrade you've delivered, and what you learned from it.",
      questionVi:
        "Sử dụng mô hình STAR (Tình huống, Nhiệm vụ, Hành động, Kết quả), hãy kể về một dự án chuyển đổi kỹ thuật (migration) hoặc nâng cấp hạ tầng thử thách nhất mà bạn từng thực hiện, và bài học bạn rút ra.",
      hints: [
        "S: Legacy MDaemon server with 400+ users, reliability/scalability limits",
        "T: Migrate to Exchange Online + Hybrid Identity with minimal downtime",
        "A: Audit, TTL prep, pilot group, batched pre-stage sync, weekend cutover, Monday hypercare",
        "R: 400+ mailboxes live with near-zero disruption, stronger security & easier management",
      ],
      expectedKeywords: [
        { label: "Situation & Task clearly framed", terms: ["situation", "task", "legacy", "mdaemon", "400", "downtime", "bối cảnh", "nhiệm vụ"] },
        { label: "Specific technical Actions taken by YOU ('I')", terms: ["pilot", "batch", "ttl", "sync", "entra", "intune", "dns", "cutover", "plan", "hành động"] },
        { label: "Quantifiable Result / business impact", terms: ["result", "zero", "minimal", "smooth", "uptime", "kết quả", "thành công", "giảm"] },
        { label: "Reflection / lesson learned", terms: ["learn", "lesson", "bài học", "communication", "checklist", "improve", "cải thiện"] },
      ],
      mentor: {
        coreConceptVi:
          "Trong phỏng vấn hành vi tiếng Anh, nhà tuyển dụng rất thích cấu trúc **STAR** và đặc biệt chú ý đại từ **'I'** (chính bạn làm gì, thay vì chỉ nói chung chung 'we'). Nên chia tỷ lệ thời lượng hợp lý: **S (15%) → T (15%) → A (50% — phần quan trọng nhất!) → R + Lesson Learned (20%)**. Dự án migrate 400+ mailbox MDaemon → Exchange Online của Thành là câu chuyện STAR 10/10!",
        enterpriseWhyVi:
          "Cách kể câu chuyện có con số cụ thể (400+ mailboxes, 48h TTL prep, 50–80 user batches, weekend cutover) giúp nhà tuyển dụng tin ngay bạn là người trực tiếp thực chiến chứ không chỉ đứng phụ.",
        stepsVi: [
          "1. **Situation**: Công ty đang dùng MDaemon on-premises cho hơn 400 người dùng, gặp giới hạn về quản trị tập trung, bảo mật email và khả năng làm việc từ xa.",
          "2. **Task**: Tôi phụ trách lập kế hoạch và thực thi chuyển đổi toàn bộ 400+ hộp thư lên Exchange Online, tích hợp Hybrid Entra ID và Intune với downtime tối thiểu cho vận hành.",
          "3. **Action**: Kiểm kê dung lượng/alias, chuẩn hóa AD & Entra Connect, hạ DNS TTL trước 48h, chạy nhóm pilot, đồng bộ trước theo từng batch để tránh throttling, cutover MX/SPF/DKIM/DMARC cuối tuần, chạy final delta sync và chuẩn bị tài liệu hướng dẫn + trực hỗ trợ sáng thứ Hai.",
          "4. **Result & Learning**: Hơn 400 mailbox hoạt động ổn định ngay sáng thứ Hai gần như không gián đoạn, cải thiện rõ rệt khả năng chống spam/phishing. Bài học lớn nhất là truyền thông sớm với người dùng cuối quan trọng ngang với cấu hình kỹ thuật.",
        ],
        commands: `# Công thức STAR nhanh để nhớ khi nói tiếng Anh:
S (Situation) : Legacy MDaemon, 400+ mailboxes, growing security/remote-work needs.
T (Task)      : Migrate to Exchange Online + Hybrid AD + Intune with minimal downtime.
A (Action)    : Audited mailboxes -> Pilot -> Pre-staged batches -> Weekend DNS cutover -> Final delta sync.
R (Result)    : 400+ users live on Monday with near-zero disruption; learned that clear user comms matter as much as CLI skills.`,
        modelAnswerEn:
          "Sure. **Situation:** Our organization was running an on-premises MDaemon mail server for over 400 users, which created maintenance overhead and limited remote collaboration and email security. **Task:** I was tasked with migrating all 400+ mailboxes to Exchange Online and establishing Hybrid Identity with Entra ID Connect and Intune while keeping business disruption near zero. **Action:** I started with a full mailbox and alias audit, cleaned up AD attributes, and lowered DNS TTL 48 hours in advance. I ran a pilot group first, then pre-staged historical emails in controlled batches to avoid throttling. Over a scheduled weekend cutover, I switched MX and Autodiscover, configured SPF, DKIM, and DMARC, ran a final delta sync, and prepared simple Outlook setup guides for staff. **Result:** All 400+ users were working smoothly on Exchange Online by Monday morning with virtually no downtime and stronger security compliance. My biggest takeaway was that proactive user communication and a solid rollback checklist are just as critical as the technical execution.",
        modelAnswerVi:
          "Vâng. **Tình huống (S):** Công ty trước đó dùng máy chủ email MDaemon tại chỗ cho hơn 400 người dùng, gây áp lực bảo trì và hạn chế làm việc từ xa cũng như bảo mật email. **Nhiệm vụ (T):** Tôi được giao chuyển đổi toàn bộ hơn 400 hộp thư lên Exchange Online, thiết lập Hybrid Identity bằng Entra ID Connect và Intune với gián đoạn tối thiểu. **Hành động (A):** Tôi kiểm kê toàn bộ mailbox và alias, làm sạch thuộc tính AD và hạ DNS TTL trước 48 giờ. Tôi triển khai nhóm pilot trước, sau đó đồng bộ trước email cũ theo từng lô có kiểm soát để tránh throttling. Vào cuối tuần cutover, tôi chuyển MX, Autodiscover, cấu hình SPF/DKIM/DMARC, chạy delta sync chốt và soạn sẵn hướng dẫn cài Outlook đơn giản cho nhân viên. **Kết quả (R):** Toàn bộ hơn 400 nhân viên làm việc ổn định trên Exchange Online từ sáng thứ Hai hầu như không có downtime và bảo mật cao hơn hẳn. Bài học lớn nhất của tôi là giao tiếp sớm với người dùng và có checklist dự phòng quan trọng ngang với tay nghề kỹ thuật.",
        confidenceCheck: {
          questionEn: "Quick check: In a STAR answer, which of the four letters should take up about 50% of your speaking time?",
          questionVi: "Kiểm tra nhanh: Trong một câu trả lời STAR, chữ cái nào trong 4 chữ nên chiếm khoảng 50% thời lượng nói của bạn?",
          quickAnswerVi: "Chữ **A (Action)** — vì nhà tuyển dụng muốn thấy rõ tư duy kỹ thuật, các bước cụ thể và quyết định mà chính bạn đã thực hiện!",
        },
      },
    },
    {
      id: "beh-l2-stakeholder-outage",
      topic: "behavioral",
      level: 2,
      round: "Junior–Mid System & Network",
      tags: ["Stakeholder Comms", "WMS Go-Live", "Stress Management", "Support"],
      questionEn:
        "Tell me about a time you supported a high-pressure Go-Live or urgent outage—like WMS Go-Live or a branch network disruption—and had to explain a technical issue calmly to non-technical managers.",
      questionVi:
        "Hãy kể về một lần bạn hỗ trợ một đợt Go-Live áp lực cao hoặc sự cố khẩn cấp — như WMS Go-Live hay gián đoạn mạng chi nhánh — và phải giải thích sự cố kỹ thuật một cách bình tĩnh cho các quản lý không chuyên về IT.",
      hints: [
        "Reference real context (Linfox WMS Go-Live or branch network outage)",
        "Stay calm, translate jargon into business impact + workaround + ETA",
        "Keep regular update cadence instead of disappearing",
        "Follow up with root cause & prevention",
      ],
      expectedKeywords: [
        { label: "Concrete high-pressure scenario (WMS Go-Live / branch outage)", terms: ["wms", "go-live", "linfox", "branch", "outage", "kho", "chi nhánh", "sự cố"] },
        { label: "Plain business language (impact, workaround, ETA)", terms: ["impact", "eta", "workaround", "simple", "plain", "non-technical", "ảnh hưởng", "dự kiến"] },
        { label: "Calm demeanor & proactive updates", terms: ["calm", "bình tĩnh", "update", "cập nhật", "transparent", "minh bạch"] },
        { label: "Resolution & preventive follow-up", terms: ["resolve", "prevent", "checklist", "document", "khắc phục", "phòng ngừa"] },
      ],
      mentor: {
        coreConceptVi:
          "Khi nói chuyện với quản lý vận hành (như Giám đốc kho WMS hay Trưởng chi nhánh) trong lúc đang sự cố, họ không cần nghe 'BGP flap' hay 'DHCP scope exhausted'. Họ chỉ cần 3 thứ theo đúng trình tự: **(1) Chuyện gì đang ảnh hưởng tới vận hành? (Impact)**, **(2) Cách làm tạm nếu có & ta đang làm gì để sửa? (Action/Workaround)**, và **(3) Bao lâu nữa sẽ cập nhật lại? (ETA)**.",
        enterpriseWhyVi:
          "Kinh nghiệm hỗ trợ Go-Live hệ thống kho vận WMS tại Linfox Logistics và hỗ trợ đa chi nhánh tại Sunflower Media/VNTT là chất liệu tuyệt vời cho câu hỏi này!",
        stepsVi: [
          "1. Nêu bối cảnh thực tế: Trong đợt Go-Live hệ thống WMS (hoặc sự cố Wi-Fi/mạng tại chi nhánh), thiết bị cầm tay/máy in tem bị gián đoạn khiến khu vực đóng hàng bị ùn tắc.",
          "2. Giữ thái độ điềm tĩnh, ưu tiên khôi phục luồng vận hành chính (workaround bằng cổng/khu vực dự phòng hoặc chuyển sang kết nối dự phòng) trước khi giải thích dài dòng.",
          "3. Giải thích cho quản lý kho bằng ngôn ngữ dễ hiểu ('Đường kết nối giữa bộ phát khu B và máy chủ kho đang nghẽn, tôi đã chuyển tạm sang điểm phát dự phòng và đang đổi thiết bị, sẽ cập nhật lại sau 15 phút').",
          "4. Sau khi xong, ghi nhận vào log Go-Live để điều chỉnh vùng phủ/cấu hình cho các ca sau không lặp lại.",
        ],
        commands: `# Khung giao tiếp 3 dòng với quản lý non-tech trong sự cố:
1. Impact     : "Warehouse scanners in Zone B lost connectivity to the WMS server."
2. Action     : "We isolated a faulty switch port and rerouted scanners to the backup uplink."
3. ETA/Update : "Operations are partially restored now; full fix expected in 15 minutes—I'll update you at 10:30."`,
        modelAnswerEn:
          "During the WMS Go-Live support at Linfox Logistics, warehouse operations depended on real-time handheld scanners and label printers, so even a 10-minute network hiccup backed up shipments. When a zone suddenly lost scanner connectivity during a busy shift, the floor supervisor was understandably stressed. Instead of using technical jargon like VLAN or AP roaming, I stayed calm and gave him three clear facts: what was affected, what immediate workaround we were putting in place to keep critical orders moving, and a 15-minute update ETA. While he redirected staff smoothly, I isolated the misconfigured access port and restored the uplink within 12 minutes. Afterward, I documented the issue in the Go-Live tracker and audited neighboring ports so the remaining shifts ran smoothly.",
        modelAnswerVi:
          "Trong đợt hỗ trợ Go-Live hệ thống WMS tại Linfox Logistics, hoạt động kho phụ thuộc hoàn toàn vào máy quét cầm tay và máy in nhãn thời gian thực, nên chỉ gián đoạn mạng 10 phút là hàng hóa bị dồn ứ. Khi một khu vực đột nhiên mất kết nối máy quét giữa ca cao điểm, quản lý kho rất căng thẳng. Thay vì dùng thuật ngữ kỹ thuật như VLAN hay AP roaming, tôi giữ bình tĩnh và cung cấp đúng 3 thông tin rõ ràng: khu vực nào đang bị ảnh hưởng, phương án xử lý tạm thời để đơn hàng gấp vẫn chạy được, và cam kết cập nhật lại sau 15 phút. Trong lúc anh điều phối nhân sự mượt mà, tôi cô lập cổng mạng cấu hình sai và khôi phục đường truyền trong 12 phút. Sau đó tôi ghi nhận vào bảng theo dõi Go-Live và rà soát các cổng lân cận để các ca tiếp theo chạy trơn tru.",
        confidenceCheck: {
          questionEn: "Quick check: What three things do non-technical managers care about most during an outage?",
          questionVi: "Kiểm tra nhanh: Ba thông tin nào quản lý không chuyên về IT quan tâm nhất trong lúc xảy ra sự cố?",
          quickAnswerVi: "1) Business Impact (Ảnh hưởng công việc gì), 2) Action / Workaround (Đang xử lý & có cách chạy tạm không), và 3) Next Update / ETA (Bao giờ có cập nhật tiếp theo).",
        },
      },
    },
    {
      id: "beh-l3-priorities-conflicts",
      topic: "behavioral",
      level: 3,
      round: "Senior Multi-site Architecture",
      tags: ["Prioritization", "Multi-Branch Ops", "Leadership", "Trade-offs"],
      questionEn:
        "Managing multi-branch infrastructure often means urgent helpdesk escalations compete with strategic projects like security hardening or migrations. How do you prioritize competing requests and push back professionally when everything is marked 'urgent'?",
      questionVi:
        "Quản trị hạ tầng đa chi nhánh thường gặp cảnh các sự cố khẩn cấp chen ngang những dự án chiến lược như tăng cường bảo mật hay migration. Bạn sắp xếp thứ tự ưu tiên các yêu cầu chồng chéo như thế nào và từ chối/đàm phán chuyên nghiệp ra sao khi ai cũng gắn mác 'gấp'?",
      hints: [
        "Impact × Urgency matrix (P1 Outage > Security Risk > Planned Project > Individual request)",
        "Make trade-offs visible to manager instead of silently burning out",
        "Protect focused project blocks & automate/delegate recurring tickets",
        "Offer concrete alternatives & realistic timelines ('Yes, by Thursday' vs flat 'No')",
      ],
      expectedKeywords: [
        { label: "Structured triage framework (Impact × Urgency / P1-P4)", terms: ["impact", "urgency", "matrix", "p1", "priority", "sla", "mức độ ảnh hưởng", "ưu tiên"] },
        { label: "Transparent negotiation & visible trade-offs", terms: ["trade-off", "manager", "negotiate", "timeline", "transparent", "thương lượng", "minh bạch", "quản lý"] },
        { label: "Reduce ticket noise via root-cause fix / automation / SOP", terms: ["automate", "sop", "root cause", "documentation", "self-service", "gpo", "tự động"] },
        { label: "Constructive pushback ('Yes, if we shift X')", terms: ["push back", "alternative", "schedule", "lịch", "đề xuất"] },
      ],
      mentor: {
        coreConceptVi:
          "Câu hỏi cấp Senior này kiểm tra **tư duy quản lý công việc & trưởng thành nghề nghiệp**. Khi mọi người đều hét 'gấp lắm!', kỹ sư giỏi không nói 'Không, tôi bận lắm' một cách cảm tính, cũng không nhận bừa tất cả rồi làm hỏng hết. Họ dùng ma trận **Impact × Urgency** (ảnh hưởng nhiều người/doanh thu/bảo mật ưu tiên trước), trao đổi minh bạch về sự đánh đổi với quản lý ('Nếu em nhận việc A ngay hôm nay thì mốc dự án B sẽ lùi 2 ngày — anh muốn em ưu tiên cái nào?'), và giải quyết tận gốc các lỗi lặp lại bằng GPO/SOP để giảm cháy nhà hàng ngày.",
        enterpriseWhyVi:
          "Vận hành đa chi nhánh ở VNTT hay bất kỳ tập đoàn nào đều cần kỹ sư biết bảo vệ tiến độ dự án dài hạn (như Intune, FortiGate hardening) mà vẫn giữ được thiện cảm với các phòng ban.",
        stepsVi: [
          "1. **Phân loại theo tác động thực (Impact × Urgency)**: P1 (sập mạng chi nhánh/mail/ERP) luôn ưu tiên số 1; tiếp theo là lỗ hổng bảo mật nghiêm trọng; rồi đến mốc dự án chiến lược; cuối cùng là yêu cầu cá nhân nhỏ lẻ.",
          "2. **Đàm phán mang tính xây dựng**: Thay vì nói 'Không', hãy xác nhận nhu cầu và đưa mốc thời gian rõ ràng ('Tôi ghi nhận yêu cầu này, hiện tôi đang xử lý bảo trì firewall ưu tiên cao nên sẽ hoàn tất cho bạn trước 3h chiều mai').",
          "3. **Minh bạch trade-off với quản lý trực tiếp**: Khi hai việc lớn cùng gấp, đưa ra 2 lựa chọn kèm hệ quả tiến độ để quản lý cùng chốt ưu tiên.",
          "4. **Cắt nguồn gây cháy bằng hệ thống hóa**: Viết SOP, tự động hóa bằng GPO/Intune/script cho các lỗi lặp đi lặp lại để giải phóng thời gian cho dự án dài hạn.",
        ],
        commands: `# Câu tiếng Anh đàm phán ưu tiên cực kỳ chuyên nghiệp:
"I want to make sure we handle this properly. Right now I'm finishing [Project A] which impacts [X users].
If we pull [Request B] in right now, [Project A] will shift by one day—would you prefer I switch focus, or schedule [Request B] for tomorrow morning?"`,
        modelAnswerEn:
          "When multiple requests are marked urgent across branches, I evaluate them using an Impact-versus-Urgency matrix rather than whoever shouts loudest. True P1 outages—like a branch VPN down or mail flow disruption—and critical security risks always take top priority. For competing non-emergency requests, I avoid saying a flat 'no'; instead, I acknowledge the need, give a realistic timeline, and make trade-offs visible to my manager—for example: 'If I take this branch request today, the Intune compliance rollout shifts by two days; which should we prioritize?' Long term, I also look at recurring escalations and eliminate them at the root using GPO automation, monitoring alerts, and clear SOPs so strategic infrastructure projects don't keep getting derailed by firefighting.",
        modelAnswerVi:
          "Khi có nhiều yêu cầu từ các chi nhánh cùng gắn mác khẩn cấp, tôi đánh giá dựa trên ma trận Mức độ ảnh hưởng và Tính cấp bách thay vì ai hối to hơn. Sự cố P1 thực sự — như rớt VPN chi nhánh hay gián đoạn email — cùng rủi ro bảo mật nghiêm trọng luôn ở ưu tiên cao nhất. Với các yêu cầu không khẩn cấp chồng chéo, tôi tránh từ chối cứng nhắc; thay vào đó, tôi ghi nhận nhu cầu, đưa mốc thời gian thực tế và làm rõ sự đánh đổi với quản lý — ví dụ: 'Nếu em làm yêu cầu chi nhánh này hôm nay thì tiến độ Intune compliance sẽ lùi 2 ngày, anh ưu tiên việc nào trước?'. Về dài hạn, tôi cũng rà soát các lỗi lặp lại và xử lý tận gốc bằng tự động hóa GPO, cảnh báo giám sát và tài liệu SOP để các dự án hạ tầng chiến lược không bị cuốn vào việc chữa cháy liên tục.",
        confidenceCheck: {
          questionEn: "Quick check: What is the best way to push back professionally when your manager adds a new urgent task while you're mid-project?",
          questionVi: "Kiểm tra nhanh: Cách chuyên nghiệp nhất để phản hồi khi sếp giao thêm một việc gấp ngay lúc bạn đang chạy dở dự án quan trọng là gì?",
          quickAnswerVi: "Trình bày rõ ràng sự đánh đổi (trade-off) về tiến độ giữa 2 việc và để sếp cùng quyết định ưu tiên, thay vì im lặng ôm hết rồi trễ cả hai!",
        },
      },
    },
    {
      id: "beh-l4-career-vision",
      topic: "behavioral",
      level: 4,
      round: "High-Pressure Incident Escalation",
      tags: ["Career Vision", "Infrastructure Leadership", "Continuous Growth", "English"],
      questionEn:
        "Where do you see yourself growing over the next 2–3 years as a System & Network Engineer, and how are you closing any skill gaps—such as cloud architecture, automation, or technical English?",
      questionVi:
        "Bạn định hướng phát triển bản thân như thế nào trong 2–3 năm tới ở vai trò System & Network Engineer, và bạn đang thu hẹp những khoảng trống kỹ năng — như kiến trúc cloud, tự động hóa hay tiếng Anh chuyên ngành — bằng cách nào?",
      hints: [
        "Build on strong hybrid foundation (M365/AD + Cisco/FortiGate + Linux LPIC-2)",
        "Next step: Senior SysNet / Infrastructure Architect / Cloud & Automation (PowerShell, Ansible, Azure/Hybrid)",
        "Concrete proof of discipline: 4 certs completed in 2026 + daily English interview practice",
        "Tie personal growth to business reliability & mentoring junior teammates",
      ],
      expectedKeywords: [
        { label: "Clear 2–3 year target (Senior SysNet / Infra Architect / Lead)", terms: ["senior", "architect", "lead", "cloud", "infrastructure", "kiến trúc", "trưởng nhóm"] },
        { label: "Specific technical upskilling (Automation / Ansible / PowerShell / Cloud / Zero Trust)", terms: ["automation", "ansible", "powershell", "terraform", "azure", "cloud", "zero trust", "tự động hóa", "python"] },
        { label: "Honest self-awareness + active English practice", terms: ["english", "tiếng anh", "practice", "gap", "improve", "luyện tập", "communication"] },
        { label: "Team impact (documentation, mentoring, reliability)", terms: ["mentor", "team", "reliability", "uptime", "business", "đội nhóm", "chia sẻ"] },
      ],
      mentor: {
        coreConceptVi:
          "Câu hỏi cấp độ cao này đánh giá **tầm nhìn, sự tự nhận thức (self-awareness) và tính kỷ luật thực thi**. Nhà tuyển dụng thích ứng viên có lộ trình thực tế gắn với nền tảng hiện tại: từ System & Network Engineer toàn diện (M365/AD + Multi-vendor Network + Linux LPIC-2) nâng cấp lên **Senior Infrastructure / Cloud & Automation Engineer** — biết viết script tự động hóa (PowerShell, Bash, Ansible), thiết kế Zero Trust / Multi-site resilience, dẫn dắt kỹ sư junior và giao tiếp tiếng Anh tự tin với vendor/đối tác quốc tế.",
        enterpriseWhyVi:
          "Thành có bằng chứng thực tế rất thuyết phục (hoàn thành CCNA, Microsoft Pro Admin, Linux SysAdmin, LPIC-2 trong năm 2026 và đang chủ động luyện tiếng Anh phỏng vấn hàng ngày) — đừng ngại thừa nhận tiếng Anh là mục tiêu đang rèn luyện vì sự cầu tiến có hành động cụ thể luôn ghi điểm cực mạnh!",
        stepsVi: [
          "1. **Tầm nhìn 2–3 năm**: Phát triển thành Senior System & Network Engineer / Infrastructure Architect có khả năng thiết kế hạ tầng Hybrid Cloud chịu lỗi cao và bảo mật Zero Trust cho hệ thống đa chi nhánh.",
          "2. **Thu hẹp khoảng trống kỹ thuật**: Chuyển dần từ cấu hình thủ công sang Infrastructure Automation (PowerShell cho M365/AD, Bash & Ansible cho Linux/Network, monitoring tập trung).",
          "3. **Thu hẹp khoảng trống tiếng Anh**: Thẳng thắn chia sẻ rằng tôi đang luyện phản xạ phỏng vấn kỹ thuật tiếng Anh hàng ngày, đọc tài liệu chính hãng bằng tiếng Anh và luyện giải thích kiến trúc rõ ràng để làm việc tốt với đối tác/vendor quốc tế.",
          "4. **Đóng góp cho tập thể**: Chuẩn hóa tài liệu vận hành, chia sẻ kiến thức và hỗ trợ các bạn IT Support/Junior nâng tay nghề như cách tôi từng được hỗ trợ trước đây.",
        ],
        commands: `# Công thức trả lời Career Vision ấn tượng:
1. Foundation : Multi-branch SysNet (M365/AD + Cisco/FortiGate + Linux LPIC-2)
2. Evolution  : Automation (PowerShell/Ansible) + Hybrid Cloud/Zero Trust + Reliability
3. Discipline : Proof via 2026 certifications + active daily technical English practice
4. Team Value : Mentoring juniors, clean runbooks, and measurable business uptime`,
        modelAnswerEn:
          "Over the next two to three years, I aim to grow into a Senior System & Network Engineer and eventually an Infrastructure Architect who designs resilient, automated, Zero-Trust multi-site environments. I've built a solid multi-domain foundation across Microsoft 365, Active Directory, Cisco/Aruba/Ruijie/FortiGate networking, and Linux—validated by completing my CCNA, Microsoft Pro Administrator, Linux SysAdmin, and LPIC-2 certifications in 2026. To close my next set of gaps, I'm actively investing in two areas: first, infrastructure automation using PowerShell, Bash, and Ansible so multi-branch changes are repeatable and error-free; and second, sharpening my technical English communication every day so I can explain complex architectures clearly to global vendors and stakeholders. Ultimately, I want to be the engineer who not only keeps uptime high, but also mentors junior teammates and leaves behind clean, scalable systems.",
        modelAnswerVi:
          "Trong 2 đến 3 năm tới, tôi hướng tới trở thành Senior System & Network Engineer và xa hơn là Infrastructure Architect có khả năng thiết kế các hệ thống đa chi nhánh chịu lỗi cao, tự động hóa và chuẩn Zero Trust. Tôi đã xây dựng nền tảng đa mảng khá vững gồm Microsoft 365, Active Directory, mạng Cisco/Aruba/Ruijie/FortiGate và Linux — được kiểm chứng qua các chứng chỉ CCNA, Microsoft Pro Administrator, Linux SysAdmin và LPIC-2 trong năm 2026. Để lấp đầy các khoảng trống tiếp theo, tôi đang tập trung mạnh vào hai hướng: thứ nhất là tự động hóa hạ tầng bằng PowerShell, Bash và Ansible để thay đổi trên nhiều chi nhánh luôn đồng nhất và ít lỗi; thứ hai là luyện tiếng Anh kỹ thuật hàng ngày để trình bày kiến trúc mạch lạc với đối tác và hãng quốc tế. Sau cùng, tôi muốn trở thành kỹ sư không chỉ giữ hệ thống ổn định cao mà còn biết kèm cặp các bạn trẻ và để lại một nền tảng gọn gàng, dễ mở rộng.",
        confidenceCheck: {
          questionEn: "Quick check: What makes mentioning an area you're improving (like English or automation) a STRENGTH rather than a weakness in an interview?",
          questionVi: "Kiểm tra nhanh: Điều gì khiến việc chia sẻ một kỹ năng bạn đang cải thiện (như tiếng Anh hay automation) trở thành ĐIỂM MẠNH thay vì điểm yếu trong phỏng vấn?",
          quickAnswerVi: "Khi bạn chứng minh được sự tự nhận thức rõ ràng KÈM theo hành động luyện tập cụ thể và kết quả đo được (như hoàn thành 4 chứng chỉ và luyện nói kỹ thuật tiếng Anh hàng ngày)!",
        },
      },
    },
  ];

  // Additional bonus drill questions for depth & variety across topics
  const EXTRA_QUESTIONS = [
    {
      id: "m365-l2-exchange-mailflow",
      topic: "m365-ad",
      level: 2,
      round: "Junior–Mid System & Network",
      tags: ["Exchange Online", "SPF/DKIM/DMARC", "Mail Security"],
      questionEn:
        "Explain the distinct roles of SPF, DKIM, and DMARC in securing corporate email on Exchange Online, and what happens if DMARC is set to `p=reject` too early?",
      questionVi:
        "Hãy giải thích vai trò riêng biệt của SPF, DKIM và DMARC trong việc bảo vệ email doanh nghiệp trên Exchange Online, và điều gì xảy ra nếu bật `p=reject` cho DMARC quá sớm?",
      hints: [
        "SPF: authorized sending IP/servers",
        "DKIM: cryptographic signature proving integrity",
        "DMARC: alignment + policy (`none` → `quarantine` → `reject`) + reports",
        "Too early `p=reject` blocks legitimate 3rd-party senders (CRM, ERP, invoices)",
      ],
      expectedKeywords: [
        { label: "SPF validates authorized sending IPs", terms: ["spf", "ip", "server", "authorized", "txt", "dns"] },
        { label: "DKIM adds cryptographic signature/integrity", terms: ["dkim", "sign", "chữ ký", "public key", "private key", "tamper", "integrity"] },
        { label: "DMARC checks alignment & sets policy (none/quarantine/reject)", terms: ["dmarc", "align", "none", "quarantine", "reject", "report", "rua"] },
        { label: "Risk of early p=reject breaking legitimate senders", terms: ["legitimate", "crm", "erp", "marketing", "block", "chặn nhầm", "bounce", "invoice"] },
      ],
      mentor: {
        coreConceptVi:
          "Bộ ba chống giả mạo email hoạt động bổ trợ cho nhau: **SPF** liệt kê các máy chủ/IP được phép gửi mail thay mặt domain; **DKIM** gắn chữ ký mã hóa vào header để chứng minh email không bị chỉnh sửa trên đường đi; **DMARC** kiểm tra sự khớp (alignment) giữa header `From` người dùng thấy với SPF/DKIM, đồng thời hướng dẫn máy chủ nhận phải làm gì (`p=none`, `p=quarantine`, `p=reject`) và gửi báo cáo về cho IT.",
        enterpriseWhyVi:
          "Bật thẳng `p=reject` ngay ngày đầu mà chưa chạy `p=none` đọc báo cáo là sai lầm rất hay gặp: các hệ thống như ERP, hóa đơn điện tử, máy scan gửi mail, hay phần mềm marketing sẽ bị khách hàng chặn thẳng tay!",
        stepsVi: [
          "1. Cấu hình SPF chuẩn (giữ dưới 10 DNS lookup) và bật ký DKIM trong Microsoft Defender / Exchange Online.",
          "2. Triển khai DMARC theo 3 bước an toàn: `p=none` (2–4 tuần để thu thập báo cáo `rua` phát hiện mọi hệ thống gửi mail hợp lệ) → `p=quarantine` → cuối cùng mới lên `p=reject`.",
          "3. Xử lý từng nguồn gửi mail hợp lệ (ERP, HR, CRM) bằng subdomain riêng hoặc thêm SPF/DKIM chuẩn trước khi siết chính sách.",
        ],
        commands: `# Kiểm tra cả 3 bản ghi bảo mật email cho domain
nslookup -type=TXT company.com
nslookup -type=CNAME selector1._domainkey.company.com
nslookup -type=TXT _dmarc.company.com`,
        modelAnswerEn:
          "SPF defines which mail servers and IP addresses are authorized to send email for our domain, DKIM attaches a cryptographic signature to verify message integrity and sender authenticity, and DMARC ties them together by enforcing domain alignment and instructing receiving servers whether to monitor (`none`), quarantine, or reject failing messages—while sending aggregate reports back to IT. Setting `p=reject` too early is dangerous because legitimate third-party services—like ERP invoice mailers, scanners, or marketing tools—often fail alignment until properly configured, causing business-critical emails to bounce. I always roll out DMARC in stages: start with `p=none` to audit reports, fix every legitimate sender, move to `p=quarantine`, and only then enforce `p=reject`.",
        modelAnswerVi:
          "SPF quy định những máy chủ và địa chỉ IP nào được phép gửi email cho tên miền công ty, DKIM gắn chữ ký mã hóa để xác thực tính toàn vẹn và nguồn gốc thư, còn DMARC liên kết cả hai bằng cơ chế khớp tên miền (alignment) và ra lệnh cho máy chủ nhận chỉ theo dõi (`none`), đưa vào cách ly (`quarantine`) hay từ chối thẳng (`reject`), đồng thời gửi báo cáo tổng hợp về cho IT. Đặt `p=reject` quá sớm rất nguy hiểm vì các dịch vụ bên thứ ba hợp lệ như gửi hóa đơn ERP, máy scan hay công cụ marketing có thể bị chặn mất thư quan trọng. Tôi luôn triển khai DMARC theo từng bước: `p=none` để rà soát báo cáo, chuẩn hóa hết các nguồn hợp lệ, lên `p=quarantine` rồi mới bật `p=reject`.",
        confidenceCheck: {
          questionEn: "Quick check: Which DMARC policy value should you ALWAYS start with on a domain to monitor without breaking legitimate email?",
          questionVi: "Kiểm tra nhanh: Bạn nên LUÔN bắt đầu với giá trị chính sách DMARC nào để theo dõi mà không làm gián đoạn email hợp lệ?",
          quickAnswerVi: "`p=none` (kèm địa chỉ nhận báo cáo `rua=mailto:...`) để thu thập dữ liệu tất cả nguồn gửi email trước khi siết lên `quarantine` và `reject`.",
        },
      },
    },
    {
      id: "net-l1-dhcp-dns-flow",
      topic: "network-firewall",
      level: 1,
      round: "HR & Technical Screen",
      tags: ["DHCP DORA", "DNS", "APIPA", "Troubleshooting"],
      questionEn:
        "A user plugs their laptop into an office wall jack and gets a `169.254.x.x` IP address with no network access. What does that IP indicate, how does DHCP normally work (DORA), and how do you troubleshoot it?",
      questionVi:
        "Một nhân viên cắm dây mạng vào ổ tường văn phòng và máy nhận địa chỉ IP `169.254.x.x`, không vào được mạng. Địa chỉ IP này báo hiệu điều gì, DHCP bình thường hoạt động theo quy trình nào (DORA), và bạn xử lý lỗi ra sao?",
      hints: [
        "169.254.x.x = APIPA (failed to reach DHCP server)",
        "DORA: Discover, Offer, Request, Acknowledge",
        "Check Layer 1/2: VLAN assignment, `ip helper-address` (DHCP Relay), DHCP scope exhaustion",
        "Verify with `ipconfig /release` & `/renew` + switch port status",
      ],
      expectedKeywords: [
        { label: "169.254.x.x is APIPA (DHCP failure)", terms: ["apipa", "dhcp", "fail", "không nhận", "auto", "169.254"] },
        { label: "DORA 4-step process", terms: ["dora", "discover", "offer", "request", "ack"] },
        { label: "Check VLAN, IP Helper/DHCP Relay & scope pool", terms: ["vlan", "helper", "relay", "scope", "pool", "full", "đầy", "snooping"] },
        { label: "Basic verification (cable/port/ipconfig)", terms: ["ipconfig", "cable", "port", "switch", "link", "shutdown"] },
      ],
      mentor: {
        coreConceptVi:
          "Địa chỉ `169.254.0.0/16` là **APIPA** (Automatic Private IP Addressing) do Windows tự gán khi không nhận được phản hồi từ DHCP Server. Bình thường DHCP cấp IP qua 4 bước **DORA**: **D**iscover (Client broadcast tìm server) → **O**ffer (Server đề nghị IP) → **R**equest (Client xin nhận IP đó) → **A**cknowledge (Server chốt cấp kèm subnet mask, gateway, DNS).",
        enterpriseWhyVi:
          "Đây là ticket hàng ngày ở mọi doanh nghiệp nhiều VLAN. Trong mạng chia VLAN, nguyên nhân cực phổ biến ngoài dây mạng/cổng sai VLAN là quên cấu hình **DHCP Relay (`ip helper-address`)** trên L3 Switch/FortiGate (vì gói Discover là broadcast không tự vượt qua router!), hết dải IP (DHCP Scope Full), hoặc DHCP Snooping chặn nhầm cổng trunk.",
        stepsVi: [
          "1. Hỏi xem chỉ 1 máy bị hay cả khu vực/VLAN bị để phân biệt lỗi cục bộ (cáp/port) với lỗi diện rộng (DHCP server/relay).",
          "2. Nếu chỉ 1 máy: kiểm tra dây patch cord, đèn link switch, xem cổng switch có gán đúng VLAN không, thử `ipconfig /release && ipconfig /renew`.",
          "3. Nếu cả VLAN bị: kiểm tra DHCP Server còn sống và còn IP trống trong Scope không, kiểm tra `ip helper-address` trên SVI/interface VLAN, và kiểm tra DHCP Snooping `trust` trên cổng uplink.",
        ],
        commands: `# Trên máy trạm Windows
ipconfig /release
ipconfig /renew

# Trên Cisco L3 Switch: Kiểm tra DHCP Relay (ip helper-address) của VLAN 10
show running-config interface vlan 10
# interface Vlan10
#  ip address 10.10.10.1 255.255.255.0
#  ip helper-address 10.10.30.10`,
        modelAnswerEn:
          "A `169.254.x.x` address is an APIPA address, which means the workstation could not obtain a lease from a DHCP server. Normally, DHCP follows the four-step DORA process: Discover, Offer, Request, and Acknowledge. To troubleshoot, I first check whether the issue affects just one desk or the entire VLAN. If it's one user, I verify physical link status, confirm the switch port is in the right access VLAN and not err-disabled, and test `ipconfig /release` and `/renew`. If multiple users in the same VLAN are affected, I check whether the DHCP server service is healthy, confirm the DHCP scope isn't exhausted, verify the `ip helper-address` (DHCP relay) on the Layer 3 gateway, and check that DHCP Snooping trusts the uplink port.",
        modelAnswerVi:
          "Địa chỉ `169.254.x.x` là IP APIPA, cho biết máy trạm không nhận được cấp phát từ máy chủ DHCP. Bình thường DHCP hoạt động theo quy trình 4 bước DORA: Discover, Offer, Request và Acknowledge. Để xử lý, trước tiên tôi kiểm tra xem chỉ 1 máy bị hay cả VLAN đều bị. Nếu chỉ 1 máy, tôi kiểm tra dây mạng, đèn cổng switch, xác nhận cổng đang ở đúng Access VLAN không bị err-disabled và chạy `ipconfig /release`, `/renew`. Nếu nhiều máy trong cùng VLAN cùng bị, tôi kiểm tra dịch vụ DHCP Server có đang chạy không, dải IP (scope) có bị đầy không, xác minh cấu hình `ip helper-address` (DHCP relay) trên cổng Layer 3 gateway và kiểm tra DHCP Snooping đã trust cổng uplink chưa.",
        confidenceCheck: {
          questionEn: "Quick check: Why do we need `ip helper-address` (DHCP Relay) when the DHCP server lives in a different VLAN from the client PCs?",
          questionVi: "Kiểm tra nhanh: Tại sao ta cần `ip helper-address` (DHCP Relay) khi máy chủ DHCP nằm ở VLAN khác với máy trạm?",
          quickAnswerVi: "Vì gói DHCP Discover là gói Broadcast (Layer 2) và Router/L3 Switch mặc định chặn Broadcast giữa các VLAN. DHCP Relay sẽ bắt gói Discover đó và chuyển tiếp dạng Unicast tới địa chỉ IP của DHCP Server!",
        },
      },
    },
    {
      id: "sys-l2-linux-perf-triage",
      topic: "sysadmin",
      level: 2,
      round: "Junior–Mid System & Network",
      tags: ["Linux Performance", "LPIC-2", "CPU/IO/Memory", "Troubleshooting"],
      questionEn:
        "Users report that an internal Linux application server has become extremely slow. Using standard Linux tools (LPIC-2), walk through your first 60 seconds of performance triage across CPU, Memory, Disk I/O, and Network.",
      questionVi:
        "Người dùng báo một máy chủ ứng dụng Linux nội bộ đột nhiên chạy rất chậm. Sử dụng các công cụ chuẩn trên Linux (LPIC-2), hãy trình bày 60 giây đầu tiên kiểm tra hiệu năng trên 4 trục: CPU, RAM, Disk I/O và Mạng.",
      hints: [
        "`uptime` (Load Average vs CPU core count) & `dmesg -T | tail`",
        "`top`/`htop` or `mpstat` (user vs sys vs iowait `%wa`)",
        "`free -h` & `vmstat 1` (swap thrashing / available memory)",
        "`iostat -xz 1` / `iotop` (disk bottleneck) & `ss -s` / `sar -n DEV 1` (network)",
      ],
      expectedKeywords: [
        { label: "Load average & CPU breakdown (uptime/top/iowait)", terms: ["uptime", "load", "top", "htop", "cpu", "iowait", "mpstat"] },
        { label: "Memory & swap pressure (free/vmstat)", terms: ["free", "vmstat", "ram", "memory", "swap", "cache", "available"] },
        { label: "Disk I/O bottleneck (iostat/iotop/df)", terms: ["iostat", "iotop", "disk", "i/o", "io", "util", "await", "df"] },
        { label: "Network saturation/errors (ss/sar/ip -s)", terms: ["ss", "sar", "netstat", "network", "drop", "tcp", "iftop", "dmesg"] },
      ],
      mentor: {
        coreConceptVi:
          "Phương pháp chẩn đoán hiệu năng 60 giây kinh điển (dựa trên USE Method của Brendan Gregg & chuẩn LPIC-2) giúp bạn không bị lạc lối khi server chậm: kiểm tra lần lượt **Load Average + dmesg → CPU (`%us`, `%sy`, `%wa`) → Memory/Swap → Disk I/O → Network**. Đặc biệt chú ý: Load Average cao nhưng CPU `%us` thấp còn `%wa` (iowait) cao ngất → thủ phạm là **ổ đĩa (Disk I/O)** chứ không phải thiếu CPU!",
        enterpriseWhyVi:
          "Câu hỏi này đánh giá cực tốt chiều sâu LPIC-2 thực chiến — phân biệt được 'available memory' với 'free memory' (vì Linux luôn tận dụng RAM rảnh làm page cache!) là chi tiết khiến interviewer gật gù ngay.",
        stepsVi: [
          "1. `uptime` & `nproc`: So sánh Load Average (1m/5m/15m) với số nhân CPU để biết hệ thống đang tăng tải hay giảm tải, kèm `dmesg -T | tail` soi lỗi phần cứng/OOM.",
          "2. `top` / `vmstat 1`: Xem cột `%us` (ứng dụng ngốn CPU), `%sy` (kernel), `%wa` (chờ Disk I/O), và cột `si`/`so` (swap in/out liên tục = thiếu RAM trầm trọng!).",
          "3. `free -h`: Đọc cột **available** (đừng hoảng khi thấy `free` thấp vì Linux dùng RAM cho buff/cache).",
          "4. `iostat -xz 1`: Soi `%util` và `await` để bắt ổ đĩa bão hòa; kết hợp `ss -s` và `ip -s link` kiểm tra rớt gói mạng hoặc cạn kiệt socket TCP.",
        ],
        commands: `# Bộ lệnh 60 giây chuẩn LPIC-2 (USE Method)
uptime && nproc
dmesg -T | tail -n 15
vmstat 1 5
free -h
iostat -xz 1 3
ss -s && ip -s link`,
        modelAnswerEn:
          "In the first 60 seconds, I follow a structured triage across CPU, memory, disk I/O, and network. First, I run `uptime` and `nproc` to compare 1-, 5-, and 15-minute load averages against CPU cores, plus `dmesg -T | tail` to spot kernel errors or OOM events. Second, I check `vmstat 1` and `top` to see whether high load is driven by user CPU, system CPU, or high `iowait`. Third, I inspect `free -h`—focusing on the `available` column rather than `free` since Linux caches aggressively—and watch `si/so` in `vmstat` for swap thrashing. Fourth, if I/O wait is elevated, I run `iostat -xz 1` to examine disk `await` and `%util`. Finally, I check `ss -s` and `ip -s link` for socket exhaustion or NIC packet drops, then drill into the top offending process.",
        modelAnswerVi:
          "Trong 60 giây đầu tiên, tôi kiểm tra bài bản theo 4 trục: CPU, RAM, Disk I/O và Mạng. Trước tiên tôi chạy `uptime` cùng `nproc` để so sánh load average 1/5/15 phút với số nhân CPU, kèm `dmesg -T | tail` để bắt lỗi kernel hoặc OOM. Thứ hai, tôi dùng `vmstat 1` và `top` để xem tải cao do tiến trình người dùng, kernel hay do `iowait`. Thứ ba, tôi kiểm tra `free -h` — tập trung vào cột `available` thay vì `free` vì Linux tận dụng RAM làm cache — và xem cột `si/so` trong `vmstat` xem có bị swap liên tục không. Thứ tư, nếu I/O wait cao, tôi chạy `iostat -xz 1` soi độ trễ `await` và `%util` của ổ đĩa. Cuối cùng tôi kiểm tra `ss -s` và `ip -s link` xem có cạn socket hay rớt gói mạng không rồi đi sâu vào tiến trình gây nghẽn.",
        confidenceCheck: {
          questionEn: "Quick check: On Linux, why shouldn't you panic if `free -h` shows very little 'free' RAM while 'available' RAM is still 60%?",
          questionVi: "Kiểm tra nhanh: Trên Linux, tại sao bạn không cần hoảng khi `free -h` báo cột 'free' rất thấp nhưng cột 'available' vẫn còn 60%?",
          quickAnswerVi: "Vì Linux chủ động dùng RAM nhàn rỗi làm disk page cache (`buff/cache`) để tăng tốc đọc ghi, và sẽ tự động giải phóng ngay lượng RAM đó khi ứng dụng cần — nên chỉ số thực tế cần theo dõi là cột `available`!",
        },
      },
    },
  ];

  // Verified profile anchors & 3-4 quick-recall Talking Points for every curated question
  // Strictly grounded in Nguyễn Viết Thành's real CV (zero fabricated roles or projects)
  const PROFILE_MENTOR_ENRICHMENTS = {
    "m365-l1-hybrid-id": {
      profileAnchors: [
        "Microsoft 365 Migration (400+ mailboxes MDaemon → Exchange Online)",
        "Hybrid Identity (Entra ID / Azure AD Connect)",
        "Microsoft Pro Administrator (2026)",
      ],
      talkingPoints: [
        "**Single Identity:** Entra Connect syncs AD DS users/groups to Entra ID (1 tài khoản dùng chung LAN + M365).",
        "**Hash-of-a-Hash (PHS):** Không bao giờ gửi plaintext password lên cloud; ít hạ tầng hơn AD FS.",
        "**Cloud Resilience:** Mất DC hoặc đứt WAN chi nhánh, nhân viên vẫn đăng nhập được Exchange Online & Teams.",
        "**CV Proof:** Nhắc dự án migrate 400+ mailbox MDaemon → Exchange Online kèm Hybrid Entra ID & Seamless SSO.",
      ],
    },
    "m365-l1-gpo-order": {
      profileAnchors: [
        "Active Directory Infrastructure (AD DS, GPO, Permissions)",
        "VNTT Multi-branch SysNet Ops",
        "Microsoft Pro Administrator (2026)",
      ],
      talkingPoints: [
        "**LSDOU Order:** Local → Site → Domain → OU (áp sau cùng thắng; Enforced ghi đè Block Inheritance).",
        "**Verify First:** Kiểm tra DNS trỏ về DC nội bộ + chạy `gpupdate /force` và `gpresult /h`.",
        "**Common Traps:** Thiếu quyền Read cho Domain Computers, Security Filtering/WMI lọc nhầm, hoặc lỗi SYSVOL.",
        "**CV Proof:** Liên hệ kinh nghiệm xây dựng & quản trị AD DS, GPO phân quyền tập trung tại doanh nghiệp.",
      ],
    },
    "m365-l2-mdaemon-cutover": {
      profileAnchors: [
        "Microsoft 365 Migration (400+ mailboxes MDaemon → Exchange Online)",
        "Hybrid Identity (Entra ID / Azure AD Connect) & Microsoft Intune",
        "Microsoft Pro Administrator (2026)",
      ],
      talkingPoints: [
        "**Prep & TTL:** Audit 400+ mailbox/alias, chuẩn hóa Entra Connect, hạ DNS TTL xuống 300s trước 48h.",
        "**Pilot & Batches:** Chạy nhóm pilot + pre-stage IMAP theo từng lô 50–80 hộp thư để tránh throttling.",
        "**Weekend Cutover:** Đổi MX + Autodiscover, cấu hình chuẩn SPF / DKIM / DMARC chống rơi vào Spam.",
        "**Delta Sync & Hypercare:** Chạy delta sync đợt chốt gom nốt thư giao thời + trực hỗ trợ sáng thứ Hai.",
      ],
    },
    "m365-l2-aad-sync-error": {
      profileAnchors: [
        "Hybrid Identity (Entra ID / Azure AD Connect)",
        "Microsoft 365 Migration (400+ mailboxes)",
        "Active Directory Infrastructure (AD DS)",
      ],
      talkingPoints: [
        "**Diagnose First:** Soi lỗi `AttributeValueMustBeUnique` trong Synchronization Service Manager / Entra Health.",
        "**Hidden Culprit:** Kiểm tra cả thùng rác Entra Deleted Users (30 ngày) & Shared Mailbox giữ trùng SMTP.",
        "**Soft vs Hard Match:** Ưu tiên chuẩn hóa `SMTP:`/UPN để Soft-Match; nếu lỗi dùng `ObjectGUID` Base64 gán `OnPremisesImmutableId` (Hard-Match).",
        "**Safety Rule:** Tuyệt đối không xóa bừa cloud user đang có mailbox hoạt động.",
      ],
    },
    "m365-l3-intune-ca-architecture": {
      profileAnchors: [
        "Microsoft Intune & Hybrid Entra ID implementation",
        "VNTT Multi-branch IT Infrastructure (04/2026–Present)",
        "Endpoint Security & Compliance",
      ],
      talkingPoints: [
        "**Safety Net First:** Luôn tạo 2 tài khoản Break-Glass Global Admin (cloud-only) loại trừ khỏi mọi CA policy.",
        "**Zero-Touch Enroll:** Hybrid Entra Join + GPO tự động enroll 400+ máy Windows vào Intune (`dsregcmd /status`).",
        "**Compliance + MAM:** Máy công ty áp Intune Compliance (BitLocker, OS, AV); điện thoại BYOD dùng MAM App Protection.",
        "**Phased Rollout:** Bật Conditional Access ở chế độ **Report-Only** 1–2 tuần rồi mới enforce theo từng nhóm chi nhánh.",
      ],
    },
    "m365-l4-crisis-mail-sync": {
      profileAnchors: [
        "VNTT Multi-branch SysNet Ops",
        "400+ Mailbox MDaemon → Exchange Online Migration",
        "Active Directory & Exchange Online Troubleshooting",
      ],
      talkingPoints: [
        "**Control Comms (0–5m):** Chốt P1, cam kết cập nhật mỗi 15 phút cho lãnh đạo để đội kỹ thuật tập trung xử lý.",
        "**Parallel Triage:** Luồng 1 soi Entra Sign-in Logs & AD Event 4740 (NAT IP/Named Locations/cached creds); Luồng 2 soi Message Trace & mã NDR `550 5.7.x`.",
        "**Fix-Forward vs Rollback:** Ưu tiên sửa SPF/DKIM/Trusted IP/unblock user thay vì rollback MX gây rối DNS propagation.",
        "**Verify & RCA:** Gửi test mail ra ngoài, xác nhận 3 chi nhánh thông suốt và gửi báo cáo RCA trong 24h.",
      ],
    },
    "m365-l2-exchange-mailflow": {
      profileAnchors: [
        "Microsoft 365 Migration (MDaemon → Exchange Online)",
        "Microsoft Pro Administrator (2026)",
      ],
      talkingPoints: [
        "**SPF = Who:** Liệt kê IP/server được phép gửi mail thay mặt domain (giữ ≤ 10 DNS lookups).",
        "**DKIM = Integrity:** Chữ ký số mã hóa chứng minh nội dung thư không bị sửa trên đường truyền.",
        "**DMARC = Alignment & Policy:** Đối chiếu `From` với SPF/DKIM + ra lệnh `none` → `quarantine` → `reject`.",
        "**Avoid Outage:** Luôn bắt đầu bằng `p=none` đọc báo cáo `rua` kẻo chặn nhầm mail ERP/hóa đơn hợp lệ.",
      ],
    },
    "net-l1-vlan-trunk": {
      profileAnchors: [
        "Enterprise Network Infrastructure (Cisco, Aruba, Ruijie, FortiGate)",
        "CCNA (NGN Networking Academy, 2026)",
      ],
      talkingPoints: [
        "**Access vs Trunk:** Access mang 1 VLAN (untagged xuống PC/camera); Trunk mang nhiều VLAN bằng thẻ **802.1Q**.",
        "**Multi-Vendor Proof:** Nhắc thực tế Cisco/Ruijie dùng `access/trunk`, còn Aruba OS-Switch dùng `untagged/tagged`.",
        "**Native VLAN:** Phải khớp cả hai đầu Trunk để tránh rò rỉ hoặc lỗi giao tiếp.",
        "**Inter-VLAN Routing:** Dùng SVI trên Core L3 Switch cho tốc độ cao, hoặc VLAN sub-interface trên FortiGate để siết policy.",
      ],
    },
    "net-l1-fortigate-policy": {
      profileAnchors: [
        "FortiGate Firewall Operations (Multi-branch)",
        "Enterprise Network Infrastructure (VNTT / Sunflower Media)",
        "CCNA (2026)",
      ],
      talkingPoints: [
        "**Top-Down, First-Match:** Khớp rule đầu tiên là dừng → luôn đặt rule cụ thể/Deny lên trên rule Allow rộng.",
        "**Stateful + Implicit Deny:** Tự cho chiều phản hồi qua bảng session; không khớp rule nào thì rơi vào Implicit Deny.",
        "**When to NAT:** Bật SNAT cho LAN → WAN Internet; TẮT NAT cho nội bộ VLAN-to-VLAN và Site-to-Site VPN.",
        "**CLI Proof:** Dùng `diagnose debug flow` để soi chính xác gói tin chạm Policy ID nào (nhớ tắt debug sau khi xong).",
      ],
    },
    "net-l1-dhcp-dns-flow": {
      profileAnchors: [
        "IT Support & Network Specialist (Sunflower Media, Srithai Việt Nam)",
        "Enterprise Network Infrastructure (Cisco, Aruba, Ruijie, FortiGate)",
        "CCNA (2026)",
      ],
      talkingPoints: [
        "**169.254.x.x = APIPA:** Máy Windows tự cấp IP khi không liên lạc được DHCP Server.",
        "**DORA Flow:** Discover (Broadcast) → Offer → Request → Acknowledge.",
        "**Scope Triage:** Phân biệt 1 máy bị (cáp/port/sai Access VLAN) với cả VLAN bị (DHCP service/scope full).",
        "**Multi-VLAN Key:** Nhắc `ip helper-address` (DHCP Relay) trên L3 Gateway và DHCP Snooping `trust` trên cổng uplink.",
      ],
    },
    "net-l2-ipsec-vpn": {
      profileAnchors: [
        "FortiGate Multi-branch IPsec VPN Operations (VNTT)",
        "Enterprise Network Infrastructure (Cisco, Aruba, Ruijie, FortiGate)",
        "CCNA (2026)",
      ],
      talkingPoints: [
        "**Layer Check:** Xác nhận WAN 2 đầu thông, public IP không đổi, UDP 500/4500 & ESP không bị ISP chặn.",
        "**Phase 1 vs Phase 2:** P1 lỗi → kiểm tra PSK/IKE/DH; P1 Up nhưng P2 Down → 90% lệch Subnet Selectors hoặc PFS.",
        "**FortiGate CLI:** Chạy `diagnose debug application ike -1` (lọc theo peer IP) để đọc đúng lỗi `NO_PROPOSAL_CHOSEN`.",
        "**Post-Tunnel Checks:** Kiểm tra Static Route, Blackhole Route dự phòng, và Firewall Policy 2 chiều (tắt NAT).",
      ],
    },
    "net-l2-stp-loop": {
      profileAnchors: [
        "Multi-vendor Switching (Cisco, Aruba, Ruijie)",
        "VNTT & Sunflower Media Network Operations",
        "CCNA (2026)",
      ],
      talkingPoints: [
        "**Confirm Fast:** Vào console (khi SSH nghẽn), bắt `MACFLAP`, CPU tăng vọt và broadcast counter trên port.",
        "**Isolate Immediately:** `shutdown` cổng nghi vấn hoặc rút từng uplink tầng để cứu ngay phần còn lại của chi nhánh.",
        "**Hardening Standard:** Chạy RSTP, cố định Core Switch làm Root Bridge + Root Guard ở downlink.",
        "**Edge Protection:** Bật PortFast + BPDU Guard + Storm Control + Aruba Loop Protect / Ruijie RLDP chống dumb switch.",
      ],
    },
    "net-l3-sdwan-multibranch": {
      profileAnchors: [
        "VNTT Multi-branch Enterprise Infrastructure (04/2026–Present)",
        "FortiGate Firewall & VPN Architecture",
        "CCNA (2026)",
      ],
      talkingPoints: [
        "**Why Static Fails:** Failover truyền thống chỉ nhảy khi đứt link hẳn, bó tay khi ISP bị brownout/packet loss.",
        "**Performance SLA:** Đo liên tục 3 chỉ số **Latency, Jitter, Packet Loss** tới M365 & HQ probe IP.",
        "**App-Aware Steering:** Dùng ISDB (`Microsoft-Teams`, `Microsoft-Office365`) chọn Best Quality / Lowest Cost (SLA).",
        "**Anti-Flapping:** Dựng dual IPsec overlay + đặt `hold-down-time` để chuyển mạch mượt mà không rớt cuộc gọi.",
      ],
    },
    "net-l4-crisis-ha-failover": {
      profileAnchors: [
        "VNTT Multi-branch Enterprise Network Operations",
        "FortiGate HA & Cisco/Aruba/Ruijie Core Switching",
        "CCNA (2026)",
      ],
      talkingPoints: [
        "**Verify Cluster:** Chạy `get system ha status` & `diagnose sys ha checksum show` trên con Secondary.",
        "**L1/L2 Parity Audit:** So sánh VLAN trên cổng Trunk, LACP và dây WAN của con phụ so với con chính (lỗi quên sync VLAN mới!).",
        "**ARP & Asymmetric Check:** Kiểm tra GARP cập nhật MAC ảo ở ISP/Core + chạy `diagnose debug flow` bắt lỗi Asymmetric Routing / thiếu `session-pickup`.",
        "**Prevent Recurrence:** Lên RMA thiết bị hỏng và chuẩn hóa diễn tập HA Failover + đối chiếu port định kỳ.",
      ],
    },
    "sys-l1-linux-systemd": {
      profileAnchors: [
        "Linux System Administrator (NGN Networking Academy, 2026)",
        "LPIC-2 (NGN Networking Academy, 2026)",
      ],
      talkingPoints: [
        "**Syntax First:** Luôn test cú pháp trước (`nginx -t`, `sshd -t`) để tránh tự khóa SSH hoặc sập service.",
        "**Modern Systemd Flow:** `systemctl status <svc>` + `journalctl -u <svc> -xe` thay vì đoán mò.",
        "**Socket & Perms:** Kiểm tra trùng cổng bằng `ss -tulnp` và quyền file bằng `ls -la` (+ SELinux audit log nếu RHEL).",
        "**CV Proof:** Khẳng định nền tảng thực hành chuẩn Linux System Administrator & LPIC-2 (2026).",
      ],
    },
    "sys-l1-win-fsmo-dns": {
      profileAnchors: [
        "Active Directory Infrastructure (AD DS, GPO)",
        "Microsoft Pro Administrator (2026)",
      ],
      talkingPoints: [
        "**5 FSMO Roles:** 2 Forest (Schema, Domain Naming) + 3 Domain (PDC Emulator, RID, Infrastructure) — kiểm tra bằng `netdom query fsmo`.",
        "**PDC Emulator Critical:** Quản lý đồng bộ giờ NTP (Kerberos lệch >5 phút sẽ lỗi!), mật khẩu, khóa tài khoản, GPO.",
        "**AD-Integrated DNS:** NIC mỗi DC trỏ Primary sang DC đối tác, Secondary về `127.0.0.1` tránh DNS island.",
        "**DHCP Failover:** Dùng Load Balance (cùng site) hoặc Hot Standby (liên chi nhánh) để cấp IP không gián đoạn.",
      ],
    },
    "sys-l2-linux-disk-inode": {
      profileAnchors: [
        "LPIC-2 (NGN Networking Academy, 2026)",
        "Linux System Administrator (2026)",
      ],
      talkingPoints: [
        "**Cause 1 — Inodes:** Chạy `df -i` kiểm tra `IUse% = 100%` (hàng triệu file nhỏ ở `/var/spool`, `/tmp`, session) → dọn bằng `find ... -delete`.",
        "**Cause 2 — Deleted Open Files:** Chạy `lsof +L1` bắt tiến trình vẫn giữ file descriptor của file log đã bị `rm`.",
        "**Zero-Reboot Fix:** `systemctl reload` dịch vụ hoặc `truncate -s 0 /proc/<PID>/fd/<FD>` để giải phóng ngay lập tức.",
        "**Prevention:** Cấu hình `logrotate` đúng chuẩn và thêm cảnh báo monitoring cho cả Disk % lẫn Inode %.",
      ],
    },
    "sys-l2-linux-perf-triage": {
      profileAnchors: [
        "LPIC-2 (NGN Networking Academy, 2026)",
        "Linux System Administrator (2026)",
      ],
      talkingPoints: [
        "**60-Second USE Method:** `uptime` + `nproc` + `dmesg -T | tail` để định vị tải và lỗi kernel.",
        "**CPU vs IO Wait:** `vmstat 1` & `top` — nếu `%wa` cao là nghẽn ổ đĩa chứ không phải thiếu CPU.",
        "**Available vs Free RAM:** Đọc cột `available` trong `free -h` (vì Linux chủ động dùng RAM rảnh làm page cache) + soi `si/so` swap.",
        "**Disk & Net:** `iostat -xz 1` (`await`, `%util`) + `ss -s` & `ip -s link` kiểm tra rớt gói/cạn socket.",
      ],
    },
    "sys-l2-linux-hardening": {
      profileAnchors: [
        "LPIC-2 & Linux System Administrator (2026)",
        "Enterprise Security & Compliance",
      ],
      talkingPoints: [
        "**Minimize & Patch:** Cập nhật security patch và tắt toàn bộ dịch vụ/cổng thừa (`ss -tulnp`).",
        "**Lock SSH:** ED25519 key auth, `PermitRootLogin no`, `PasswordAuthentication no`, test `sshd -t` + giữ phiên cũ mở.",
        "**Host Firewall + Fail2ban:** Default-deny inbound (`ufw`/`firewalld`), chỉ mở SSH từ Management VLAN/Jump Host.",
        "**Defense in Depth:** Giữ SELinux/AppArmor Enforcing + bật `auditd` & đẩy syslog tập trung.",
      ],
    },
    "sys-l3-linux-ha-ad-repl": {
      profileAnchors: [
        "LPIC-2 (NGN Networking Academy, 2026)",
        "Microsoft Pro Administrator (2026)",
        "VNTT Multi-branch Infrastructure",
      ],
      talkingPoints: [
        "**Nginx + Keepalived VIP:** 2 node Nginx chia sẻ 1 VIP qua VRRP; `vrrp_script` check `/healthz` hạ priority khi lỗi.",
        "**Prevent Split-Brain:** Mở IP protocol **112** trên firewall, ưu tiên VRRP `unicast_peer` và bật `nopreempt`.",
        "**Config Consistency:** Quản lý Nginx config & TLS cert trên Git/Ansible + luôn chạy `nginx -t` trước khi reload.",
        "**Hybrid Value:** Cho thấy năng lực làm chủ cả Linux HA (LPIC-2) lẫn Windows AD Replication (`repadmin`/`dcdiag`).",
      ],
    },
    "sys-l4-crisis-oom-ad-repl": {
      profileAnchors: [
        "LPIC-2 & Microsoft Pro Administrator (2026)",
        "VNTT Multi-branch Operations & Linfox WMS Go-Live Experience",
      ],
      talkingPoints: [
        "**Linux Silent Crash = OOM:** Chạy `dmesg -T | grep -i oom` & `ps aux --sort=-%mem` để bắt Kernel OOM Killer (`SIGKILL`).",
        "**Stabilize SLA First:** Giới hạn worker/heap hoặc bổ sung RAM/swap tạm để khôi phục ERP/WMS, điều tra memory leak sau giờ cao điểm.",
        "**AD Branch Login Failure:** Chạy `repadmin /replsummary`, `dcdiag /test:replications /test:dns` & kiểm tra kết nối về HQ PDC Emulator.",
        "**Cross-Site Root Causes:** Kiểm tra VPN, DNS, đồng bộ giờ NTP (<5 phút) và các cổng RPC/Kerberos rồi `repadmin /syncall /AdeP`.",
      ],
    },
    "sec-l1-kaspersky-basics": {
      profileAnchors: [
        "Endpoint Security (Kaspersky Endpoint Security & Compliance)",
        "Active Directory & GPO Administration",
      ],
      talkingPoints: [
        "**Full KES Policy:** Real-time File/Web/Mail + Behavior Detection chống ransomware + Device Control (chặn USB).",
        "**Tamper Protection:** Quản trị tập trung qua KSC, khóa padlock policy và bật mật khẩu chống gỡ cài đặt.",
        "**Least Privilege:** AV không chặn được 100% zero-day → tước quyền Local Admin khỏi user thường, dùng LAPS/tài khoản admin riêng.",
        "**Defense in Depth:** Kết hợp KES + MFA + Patching + Backup để giảm thiểu tối đa thiệt hại.",
      ],
    },
    "sec-l2-kaspersky-rollout": {
      profileAnchors: [
        "Endpoint Security (Kaspersky Endpoint Security)",
        "Linfox Logistics Vietnam (WMS Go-Live Support)",
        "VNTT Multi-branch Operations",
      ],
      talkingPoints: [
        "**Never Disable Globally:** Tuyệt đối không tắt AV toàn công ty hay exclude bừa ổ `C:\\` / thư mục `Temp`/`Downloads`.",
        "**Verify False Positive:** Đối chiếu SHA-256 hash & chữ ký số với nhà cung cấp ERP/WMS trước khi khôi phục từ Quarantine.",
        "**Scoped KSC Group:** Tạo policy profile riêng cho nhóm Kho/Kế toán với ngoại lệ siêu hẹp (đúng đường dẫn/hash tiến trình).",
        "**Pilot & Document:** Thử trên 2–3 máy pilot đo hiệu năng, ghi nhận tài liệu kèm lịch rà soát định kỳ.",
      ],
    },
    "sec-l2-segmentation-fortigate": {
      profileAnchors: [
        "Enterprise Network Infrastructure (Cisco, Aruba, Ruijie, FortiGate)",
        "Endpoint Security & GPO/Intune",
        "CCNA (2026)",
      ],
      talkingPoints: [
        "**Trust-Based VLANs:** Tách Corp, Server, IT Management, IoT/Camera và Guest Wi-Fi qua FortiGate Zones.",
        "**Strict Least Privilege:** Guest chỉ ra Internet (+ Client Isolation); Management chỉ mở từ Jump Host/MFA VPN.",
        "**Deep SSL Inspection Pros/Cons:** Thấy mã độc trong HTTPS nhưng phải đẩy Root CA qua GPO/Intune cho máy công ty.",
        "**4 Trade-offs:** Dùng Certificate Inspection cho Guest/BYOD, exempt Banking/Privacy, bypass cert-pinned apps (M365), theo dõi CPU.",
      ],
    },
    "sec-l3-patch-compliance": {
      profileAnchors: [
        "VNTT Multi-branch Infrastructure",
        "Microsoft Intune, Kaspersky KSC, FortiGate & Linux LPIC-2",
      ],
      talkingPoints: [
        "**Risk-Based SLAs:** Zero-day/CVE biên (FortiGate) vá trong 24–72h; bản vá định kỳ theo chu kỳ hàng tháng.",
        "**Deployment Rings:** Intune WUfB chia Ring 0 (IT) → Ring 1 (10% pilot) → Ring 2 (toàn công ty).",
        "**Backup & Upgrade Path:** Server luôn chụp snapshot & vá node phụ trước; FortiGate kiểm tra đúng Upgrade Path + backup config + HA hitless.",
        "**Measurable Compliance:** Báo cáo tỷ lệ tuân thủ (≥95%) và gắn OS baseline vào Intune Conditional Access.",
      ],
    },
    "sec-l4-crisis-ransomware": {
      profileAnchors: [
        "Kaspersky Endpoint Security & Compliance",
        "FortiGate Firewall & Active Directory / M365 Admin",
        "VNTT Multi-branch Operations",
      ],
      talkingPoints: [
        "**Contain in Minutes:** Cô lập mạng qua KSC (hoặc rút cáp mạng/tắt Wi-Fi) — **giữ máy bật** để bảo toàn RAM forensics.",
        "**Stop Spread & Protect Backups:** Khóa AD user, đóng phiên SMB trên File Server, `Revoke-MgUserSignInSession` trên M365, xác minh backup offline/immutable.",
        "**Hunt & Block IoCs:** Soi log FortiGate/KSC/AD chặn IP/Domain C2 & file hash toàn chi nhánh, rà SMB/RDP lateral movement.",
        "**Clean Recovery:** Wipe/reimage sạch máy nhiễm, reset `krbtgt` 2 lần nếu nghi lộ đặc quyền, khôi phục từ backup sạch + viết RCA.",
      ],
    },
    "beh-l1-self-intro": {
      profileAnchors: [
        "VNTT System & Network Engineer (04/2026–Present)",
        "Sunflower Media, Srithai Việt Nam & Linfox WMS Go-Live",
        "400+ MDaemon → Exchange Online + FortiGate/Cisco/Aruba/Ruijie + Kaspersky",
        "Thủ Dầu Một University + 2026 Certs (CCNA, MS Pro, Linux, LPIC-2)",
      ],
      talkingPoints: [
        "**Present (20s):** Nguyễn Viết Thành — System & Network Engineer tại VNTT (TP.HCM), vận hành hạ tầng IT đa chi nhánh.",
        "**Past Growth (30s):** ĐH Thủ Dầu Một → Linfox WMS Go-Live → Srithai → Sunflower Media → VNTT.",
        "**Flagship Proof (25s):** Migrate 400+ mailbox MDaemon → Exchange Online + Hybrid Entra ID/Intune + mạng Cisco/Aruba/Ruijie/FortiGate + Kaspersky.",
        "**Future & Certs (15s):** 4 chứng chỉ 2026 (CCNA, Microsoft Pro Admin, Linux SysAdmin, LPIC-2) + chủ động luyện tiếng Anh kỹ thuật.",
      ],
    },
    "beh-l2-star-migration": {
      profileAnchors: [
        "Microsoft 365 Migration (400+ mailboxes MDaemon → Exchange Online)",
        "Hybrid Identity (Entra ID / Azure AD Connect) & Microsoft Intune",
      ],
      talkingPoints: [
        "**S + T (30%):** MDaemon on-prem 400+ user khó mở rộng/bảo mật → nhiệm vụ lên Exchange Online + Hybrid Entra ID/Intune với downtime tối thiểu.",
        "**A (50% — Trọng tâm):** Audit → hạ TTL 48h → Pilot → Pre-stage theo batch → Weekend MX/SPF/DKIM/DMARC cutover → Final delta sync + hypercare.",
        "**R (15%):** 400+ user chạy mượt sáng thứ Hai, hầu như không gián đoạn, nâng tầm bảo mật email.",
        "**Lesson (5%):** Truyền thông sớm với người dùng & checklist dự phòng quan trọng ngang tay nghề kỹ thuật.",
      ],
    },
    "beh-l2-stakeholder-outage": {
      profileAnchors: [
        "Linfox Logistics Vietnam (06/2023–12/2023, WMS Go-Live Support)",
        "Sunflower Media / Srithai / VNTT Multi-branch Support",
      ],
      talkingPoints: [
        "**Real Story:** Nhắc trực tiếp đợt hỗ trợ Go-Live hệ thống kho vận WMS tại Linfox Logistics (áp lực vận hành thời gian thực).",
        "**No Jargon:** Không nói VLAN/AP roaming với quản lý kho — dịch sang tác động vận hành (Business Impact).",
        "**3-Line Cadence:** (1) Impact → (2) Workaround / Action đang làm → (3) ETA cập nhật tiếp theo (15 phút).",
        "**Close the Loop:** Khôi phục nhanh + ghi nhận tracker Go-Live & kiểm tra các cổng lân cận để không tái diễn.",
      ],
    },
    "beh-l3-priorities-conflicts": {
      profileAnchors: [
        "VNTT Multi-branch Enterprise Infrastructure",
        "Sunflower Media & Srithai Việt Nam Support + Projects",
      ],
      talkingPoints: [
        "**Impact × Urgency:** P1 (mất mạng chi nhánh/email/ERP) & bảo mật nghiêm trọng luôn ưu tiên số 1.",
        "**Never Flat 'No':** Xác nhận nhu cầu + đưa mốc thời gian rõ ràng ('I can deliver this by tomorrow 3 PM').",
        "**Visible Trade-offs:** Làm rõ đánh đổi tiến độ với quản lý trực tiếp để cùng chốt ưu tiên minh bạch.",
        "**Kill Repeat Noise:** Tự động hóa bằng GPO/Intune, monitoring & SOP để việc chữa cháy không phá dự án lớn.",
      ],
    },
    "beh-l4-career-vision": {
      profileAnchors: [
        "VNTT System & Network Engineer (Multi-branch)",
        "4 Certifications in 2026 (CCNA, Microsoft Pro Admin, Linux SysAdmin, LPIC-2)",
        "Active Technical English Interview Practice",
      ],
      talkingPoints: [
        "**Strong Base:** Đã đi đủ 4 trụ cột thực chiến: M365/AD + Multi-vendor Network + Linux LPIC-2 + Endpoint Security.",
        "**2–3 Year Direction:** Tiến lên Senior SysNet / Infrastructure Architect (và dài hạn hướng tới IT Infrastructure Manager / IT Leadership).",
        "**Closing Gaps Actively:** Đầu tư vào Automation (PowerShell/Bash/Ansible) + luyện phản xạ tiếng Anh kỹ thuật hàng ngày.",
        "**Proof of Discipline:** 4 chứng chỉ chuyên môn đạt được năm 2026 là bằng chứng cụ thể cho kỷ luật tự học.",
      ],
    },
  };

  const ALL_QUESTIONS = [...QUESTION_BANK, ...EXTRA_QUESTIONS].map((q) => {
    const enrich = PROFILE_MENTOR_ENRICHMENTS[q.id];
    if (!enrich) return q;
    return {
      ...q,
      profileAnchors: enrich.profileAnchors,
      mentor: {
        ...q.mentor,
        profileAnchors: enrich.profileAnchors,
        talkingPoints: enrich.talkingPoints,
      },
    };
  });

  function getQuestionsByFilter({ topic = "all", level = null, excludeIds = [] }) {
    const excluded = new Set(excludeIds || []);
    return ALL_QUESTIONS.filter((q) => {
      if (topic && topic !== "all" && q.topic !== topic) return false;
      if (level !== null && level !== undefined && q.level !== Number(level)) return false;
      if (excluded.has(q.id)) return false;
      return true;
    });
  }

  function getQuestionById(id) {
    return ALL_QUESTIONS.find((q) => q.id === id) || null;
  }

  global.SysNetApp = global.SysNetApp || {};
  global.SysNetApp.QuestionBank = {
    ALL_QUESTIONS,
    getQuestionsByFilter,
    getQuestionById,
  };
})(window);
