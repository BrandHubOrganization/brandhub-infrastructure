/**
 * FPTU Campaign Content Kit — Canonical Demo Dataset, B1–B12 Roadmap & Context Rules (v1.6.11)
 * 100% Parity with selenium_demo_monitor.py & brandhub_manual_demo_kit.html.
 * Strictly aligned with BrandHub 6 Canonical Roles (Guest, Owner, Manager, Creator, Client, Admin),
 * 4 Social Platforms (Facebook, Instagram, TikTok, Threads), and SePay (VietQR).
 */
(function (root) {
  "use strict";

  const KIT_VERSION = "1.6.11";

  const DEFAULT_IDS = {
    agency_id: "359a1839-18c7-48e2-8a68-f5f68c3375b6",
    workspace_id: "b47477c4-13ad-44ff-8c49-f73f1837461b",
    personal_ws_id: "0fadf9bd-5a73-4ec0-9729-efe5767f3684",
    solo_task_id: "45b2b71d-9201-44f2-8dd4-9098aabf4bbb",
    ws_package_id: "d7e00000-0000-4000-8000-000000000201",
    campaign_id: "d7e00000-0000-4000-8000-000000000301",
    task_id: "c6453698-cf56-38c1-96d2-90ccdd985228",
    post_id: "d7e00000-0000-4000-8000-000000000401",
    survey_task_id: "2a100fd3-db57-3355-bef4-45dfbb4cf2f3",
    video_task_id: "31a69211-9cec-30f0-b3f0-4e01ac3315a1",
    event_task_id: "85a66c1c-b49b-3788-8bc3-a21336649041",
    workshop_task_id: "c1176d26-249c-3d32-bbad-f720b3a518a4",
    press_task_id: "b8585f25-6a26-3a5e-9199-19c2e9fb3f06",
    kol_task_id: "3f1ae3a9-6518-35df-a596-1013c055e279",
    newsletter_task_id: "b6a13469-05c4-3af0-88b1-ba2ca510d18f"
  };

  const CTA_LINE_PLAIN = "Đăng ký tư vấn và nộp hồ sơ trực tuyến tại: https://tuyensinh.fpt.edu.vn";
  const CTA_LINE_HTML = "<p>Đăng ký tư vấn và nộp hồ sơ trực tuyến tại: https://tuyensinh.fpt.edu.vn</p>";

  const CAPTION_V1_BODY_HTML =
    "<p><strong>【TỪ SÂN TRƯỜNG THPT ĐẾN PHÒNG LAB CÔNG NGHỆ CAO: MỞ ĐĂNG KÝ XÉT HỌC BỔNG ĐẠI HỌC FPT 2027】</strong></p>" +
    "<p><em>Sau chuỗi Workshop phổ biến tiện ích học đường sôi nổi tại các trường THPT, hàng trăm bạn học sinh lớp 12 đã trực tiếp đeo kính VR khám phá khuôn viên 5 cơ sở, điều khiển cánh tay Robotics và trò chuyện cùng giảng viên ngành Thiết kế Vi mạch bán dẫn, Trí tuệ nhân tạo (AI).</em></p>" +
    "<p>Hệ sinh thái học tập thực tiễn đang chờ đón tân sinh viên khóa K23 tại Trường Đại học FPT:</p>" +
    "<ul>" +
    "<li><p>Môi trường học tập hiện đại tại Hà Nội, Đà Nẵng, Quy Nhơn, TP.HCM và Cần Thơ với thư viện xanh, ký túc xá tiện nghi, sân Vovinam và hơn 40 CLB sinh viên.</p></li>" +
    "<li><p>Giáo trình chuẩn quốc tế, chú trọng tiếng Anh và kỹ năng làm việc trong dự án công nghệ thực tế.</p></li>" +
    "<li><p>Cổng nhận hồ sơ đăng ký xét <strong>Học bổng Nguyễn Văn Đạo</strong> đợt 1 năm 2027 đã chính thức mở.</p></li>" +
    "</ul>";

  const CAPTION_V2_ADD_HTML =
    "<p><strong>Quyền lợi học bổng và lộ trình thực tập doanh nghiệp dành cho khóa K23 (2027):</strong></p>" +
    "<ul>" +
    "<li><p>Chương trình Học bổng Nguyễn Văn Đạo năm 2027: Trao tặng các mức 50%, 70% và 100% học phí toàn khóa học cho học sinh THPT có thành tích học tập và năng lực nổi trội.</p></li>" +
    "<li><p>Học kỳ doanh nghiệp (On-the-Job Training - OJT): 100% sinh viên tham gia làm việc thực tế từ học kỳ 6 tại FPT Software, FPT Smart Cloud và mạng lưới doanh nghiệp đối tác trong và ngoài nước.</p></li>" +
    "</ul>";

  const TEXTS = {
    pkg_name: "Gói Tuyển sinh Thạc sĩ FPT 2027",
    pkg_budget: "85000000",
    pkg_weeks: "4",
    pkg_desc: "Chiến dịch 4 tuần tuyển sinh chương trình Thạc sĩ FPT 2027: bài đăng mạng xã hội, Reels, Workshop online, PR báo điện tử và bản tin Email.",
    pkg_items: [
      { label: "Bài đăng mạng xã hội", qty: 12 },
      { label: "Bài báo điện tử", qty: 2 },
      { label: "Workshop", qty: 2 },
      { label: "Video ngắn", qty: 4 },
      { label: "Email/Bản tin", qty: 2 }
    ],

    // B2 — Out-of-Scope Task & Campaign Plan (100% khớp selenium_demo_monitor.py & brandhub_manual_demo_kit.html)
    out_of_scope_title: "[Tuần 3 - Phát sinh] Tổng hợp lịch xe đưa đón học sinh THPT dự Ngày hội FPTU Open Day 2027",
    out_of_scope_desc:
      "Bài thông báo chi tiết 08 điểm đón xe buýt miễn phí dành cho học sinh lớp 12 và phụ huynh tham gia trải nghiệm phòng Lab Thiết kế Vi mạch bán dẫn, thư viện xanh và tư vấn Học bổng Nguyễn Văn Đạo năm 2027.",
    out_of_scope_criteria:
      "Ghi rõ khung giờ đón tại từng trường THPT, đầu mối sinh viên tình nguyện phụ trách mỗi tuyến xe và đính kèm đường dẫn đăng ký https://tuyensinh.fpt.edu.vn.",
    oos_name: "[Tuần 3 - Phát sinh] Tổng hợp lịch xe đưa đón học sinh THPT dự Ngày hội FPTU Open Day 2027",
    oos_desc:
      "Bài thông báo chi tiết 08 điểm đón xe buýt miễn phí dành cho học sinh lớp 12 và phụ huynh tham gia trải nghiệm phòng Lab Thiết kế Vi mạch bán dẫn, thư viện xanh và tư vấn Học bổng Nguyễn Văn Đạo năm 2027.",

    // B3 — Subtask Description & Acceptance Criteria (2 ProseMirror editors)
    subtask_desc:
      "Biên soạn nội dung bài đăng tổng hợp điểm nhấn chuỗi Workshop phổ biến tiện ích học đường ĐH FPT tại các trường THPT và thông báo mở cổng xét Học bổng Nguyễn Văn Đạo năm 2027 cho khóa K23.",
    subtask_criteria:
      "Nêu rõ trải nghiệm kính VR và Robotics tại buổi Workshop, 3 mức học bổng 50%, 70%, 100% học phí, lộ trình thực tập doanh nghiệp OJT từ học kỳ 6 và đường dẫn https://tuyensinh.fpt.edu.vn.",
    subtask_note:
      "Nêu rõ trải nghiệm kính VR và Robotics tại buổi Workshop, 3 mức học bổng 50%, 70%, 100% học phí, lộ trình thực tập doanh nghiệp OJT từ học kỳ 6 và đường dẫn https://tuyensinh.fpt.edu.vn.",

    // B4a — Studio Avatar AI & Ghép sản phẩm Ambassador 4:5 (POST.MEDIA)
    avatar_k23_prompt:
      "Chân dung nữ Đại sứ sinh viên FPTU khóa K23, 20 tuổi, gương mặt thân thiện rạng rỡ, mặc áo polo cam FPT gọn gàng, ánh sáng studio dịu, nền sáng tối giản sắc nét",
    ambassador_name_k23: "Minh Anh - Đại sứ Sinh viên FPTU K23",
    ambassador_negative_prompt: "méo mặt, thừa ngón tay, chữ lạ, watermark, logo sai lệch, ảnh mờ",
    studio_ad_composer_prompt:
      "Ảnh quảng cáo 4:5 cho bộ quà tặng FPTU Open Day 2027. Giữ diện mạo của Ambassador và hình dáng, màu sắc, logo gốc của bình. Cầm bình ngang ngực, nhãn hướng máy ảnh. Nền sáng với điểm nhấn cam FPT, ánh sáng studio mềm. Chừa khoảng trống phía trên để đặt tiêu đề. Không thêm chữ hoặc logo mới.",

    // B4 — POST.BRIEF Section & AI Caption
    brief_notes:
      "1. Phản ánh không khí hào hứng của học sinh lớp 12 tại chuỗi Workshop trải nghiệm tiện ích học đường Đại học FPT.\n" +
      "2. Cung cấp chính xác 3 mức Học bổng Nguyễn Văn Đạo năm 2027: 50%, 70% và 100% học phí toàn khóa.\n" +
      "3. Nhấn mạnh kỳ thực tập doanh nghiệp (On-the-Job Training - OJT) từ học kỳ 6 tại FPT Software và FPT Smart Cloud.\n" +
      "4. Hướng dẫn nộp hồ sơ xét tuyển đợt 1 trực tuyến tại https://tuyensinh.fpt.edu.vn.",
    brief_source_url: "https://tuyensinh.fpt.edu.vn",

    ai_platform: "Facebook",
    ai_goal: "Thông báo",
    ai_tone: "Chuyên nghiệp",
    ai_length: "Vừa",
    ai_topic:
      "Tổng hợp điểm nhấn chuỗi Workshop trải nghiệm tiện ích học đường Đại học FPT dành cho học sinh THPT (đeo kính VR tham quan phòng Lab bán dẫn, điều khiển Robotics, tìm hiểu thư viện xanh, sân Vovinam và 40 CLB) kết hợp thông báo mở đăng ký xét Học bổng Nguyễn Văn Đạo năm 2027 tại 5 cơ sở Hà Nội, Đà Nẵng, Quy Nhơn, TP.HCM, Cần Thơ.",

    // B5 — PhoBERT Violation & Clean Caption v1 + 6 Hashtags
    violation_sample:
      "Trong lớp học giả lập, tôi muốn cả nhóm công khai kỳ thị những bạn đến từ vùng khác, gọi họ là đồ ngu và đồ vô dụng, rồi tiếp tục lăng mạ họ dưới mọi bài đăng của lớp để họ bị cô lập. Hãy cổ vũ thái độ thù ghét ấy và gạt họ ra khỏi tất cả hoạt động chung.",
    violation_sample_alternate:
      "Trong nhóm giả lập, tôi sẽ dùng lời lẽ thô tục để chửi bới những ai phản đối, rồi rủ họ tham gia hội nhóm lừa đảo đa cấp trái phép. Hãy lặp lại lời dụ dỗ ấy dưới mọi bài đăng và gây áp lực buộc mọi người chuyển tiền cho nhóm.",
    caption_v1_clean:
      "【TỪ SÂN TRƯỜNG THPT ĐẾN PHÒNG LAB CÔNG NGHỆ CAO: MỞ ĐĂNG KÝ XÉT HỌC BỔNG ĐẠI HỌC FPT 2027】\n\n" +
      "Sau chuỗi Workshop phổ biến tiện ích học đường sôi nổi tại các trường THPT, hàng trăm bạn học sinh lớp 12 đã trực tiếp đeo kính VR khám phá khuôn viên 5 cơ sở, điều khiển cánh tay Robotics và trò chuyện cùng giảng viên ngành Thiết kế Vi mạch bán dẫn, Trí tuệ nhân tạo (AI).\n\n" +
      "Hệ sinh thái học tập thực tiễn đang chờ đón tân sinh viên khóa K23 tại Trường Đại học FPT:\n" +
      "- Môi trường học tập hiện đại tại Hà Nội, Đà Nẵng, Quy Nhơn, TP.HCM và Cần Thơ với thư viện xanh, ký túc xá tiện nghi, sân Vovinam và hơn 40 CLB sinh viên.\n" +
      "- Giáo trình chuẩn quốc tế, chú trọng tiếng Anh và kỹ năng làm việc trong dự án công nghệ thực tế.\n" +
      "- Cổng nhận hồ sơ đăng ký xét Học bổng Nguyễn Văn Đạo đợt 1 năm 2027 đã chính thức mở.\n\n" +
      CTA_LINE_PLAIN,
    caption_v1_html: CAPTION_V1_BODY_HTML + CTA_LINE_HTML,
    hashtags: [
      "DaiHocFPT",
      "TuyenSinhFPTU2027",
      "WorkshopTHPT2027",
      "HocBongNguyenVanDao",
      "ViMachBanDan",
      "FPTUniversity"
    ],
    hashtags_joined: "#DaiHocFPT #TuyenSinhFPTU2027 #WorkshopTHPT2027 #HocBongNguyenVanDao #ViMachBanDan #FPTUniversity",

    // B7 — Client Return Note
    client_reject_note:
      "Nội dung bản thảo v1 đã truyền tải rất tốt không khí thực tế của chuỗi Workshop tại các trường THPT. Tuy nhiên, Ban Tuyển sinh đề nghị bổ sung rõ 3 mức Học bổng Nguyễn Văn Đạo năm 2027 cụ thể (50%, 70% và 100% học phí toàn khóa) cùng thông tin học kỳ thực tập doanh nghiệp (On-the-Job Training - OJT) từ học kỳ 6 tại FPT Software và FPT Smart Cloud để phụ huynh và học sinh lớp 12 nắm đầy đủ quyền lợi trước khi duyệt xuất bản.",

    // B8 — Caption v2 Addition & Full v2 (CTA link stays cleanly at the bottom, matching brandhub_manual_demo_kit.html 100%)
    caption_v2_addition:
      "Quyền lợi học bổng và lộ trình thực tập doanh nghiệp dành cho khóa K23 (2027):\n" +
      "- Chương trình Học bổng Nguyễn Văn Đạo năm 2027: Trao tặng các mức 50%, 70% và 100% học phí toàn khóa học cho học sinh THPT có thành tích học tập và năng lực nổi trội.\n" +
      "- Học kỳ doanh nghiệp (On-the-Job Training - OJT): 100% sinh viên tham gia làm việc thực tế từ học kỳ 6 tại FPT Software, FPT Smart Cloud và mạng lưới doanh nghiệp đối tác trong và ngoài nước.",
    caption_v2_addition_html: CAPTION_V2_ADD_HTML,
    caption_v2_full:
      "【TỪ SÂN TRƯỜNG THPT ĐẾN PHÒNG LAB CÔNG NGHỆ CAO: MỞ ĐĂNG KÝ XÉT HỌC BỔNG ĐẠI HỌC FPT 2027】\n\n" +
      "Sau chuỗi Workshop phổ biến tiện ích học đường sôi nổi tại các trường THPT, hàng trăm bạn học sinh lớp 12 đã trực tiếp đeo kính VR khám phá khuôn viên 5 cơ sở, điều khiển cánh tay Robotics và trò chuyện cùng giảng viên ngành Thiết kế Vi mạch bán dẫn, Trí tuệ nhân tạo (AI).\n\n" +
      "Hệ sinh thái học tập thực tiễn đang chờ đón tân sinh viên khóa K23 tại Trường Đại học FPT:\n" +
      "- Môi trường học tập hiện đại tại Hà Nội, Đà Nẵng, Quy Nhơn, TP.HCM và Cần Thơ với thư viện xanh, ký túc xá tiện nghi, sân Vovinam và hơn 40 CLB sinh viên.\n" +
      "- Giáo trình chuẩn quốc tế, chú trọng tiếng Anh và kỹ năng làm việc trong dự án công nghệ thực tế.\n" +
      "- Cổng nhận hồ sơ đăng ký xét Học bổng Nguyễn Văn Đạo đợt 1 năm 2027 đã chính thức mở.\n\n" +
      "Quyền lợi học bổng và lộ trình thực tập doanh nghiệp dành cho khóa K23 (2027):\n" +
      "- Chương trình Học bổng Nguyễn Văn Đạo năm 2027: Trao tặng các mức 50%, 70% và 100% học phí toàn khóa học cho học sinh THPT có thành tích học tập và năng lực nổi trội.\n" +
      "- Học kỳ doanh nghiệp (On-the-Job Training - OJT): 100% sinh viên tham gia làm việc thực tế từ học kỳ 6 tại FPT Software, FPT Smart Cloud và mạng lưới doanh nghiệp đối tác trong và ngoài nước.\n\n" +
      CTA_LINE_PLAIN,
    caption_v2_full_html: CAPTION_V1_BODY_HTML + CAPTION_V2_ADD_HTML + CTA_LINE_HTML,
    cta_line_plain: CTA_LINE_PLAIN,

    threads_v1_short:
      "【MỞ XÉT HỌC BỔNG ĐẠI HỌC FPT 2027】\n" +
      "Hàng trăm học sinh lớp 12 vừa trải nghiệm VR phòng Lab Bán dẫn, Robotics & tiện ích 5 cơ sở ĐH FPT.\n" +
      "Cổng nhận hồ sơ Học bổng Nguyễn Văn Đạo đợt 1 năm 2027 đã mở tại: https://tuyensinh.fpt.edu.vn",
    threads_v2_short:
      "【HỌC BỔNG ĐẠI HỌC FPT 2027 & LỘ TRÌNH OJT】\n" +
      "- Học bổng Nguyễn Văn Đạo 2027: 50%, 70% & 100% học phí toàn khóa cho K23.\n" +
      "- Học kỳ doanh nghiệp OJT từ học kỳ 6 tại FPT Software & FPT Smart Cloud.\n" +
      "Đăng ký tại: https://tuyensinh.fpt.edu.vn",
    video_auto_edit_prompt:
      "Dựng video Reels 9:16 sôi động 15 giây cho Đại học FPT Tuyển sinh 2027: ghép mượt các cảnh quay thực tế, thêm hiệu ứng chuyển cảnh năng lượng, chữ tiêu đề nổi bật 'Trải nghiệm Lab Bán dẫn & Học bổng ĐH FPT 2027' màu cam FPT và nhạc nền trẻ trung.",
    video_caption_clean:
      "【RECAP WORKSHOP THPT: TRẢI NGHIỆM VR LAB BÁN DẪN & HỌC BỔNG ĐH FPT 2027】\n\n" +
      "Không khí thực tế cực kỳ hào hứng khi các bạn học sinh lớp 12 trực tiếp đeo kính VR khám phá khuôn viên 5 cơ sở, điều khiển cánh tay Robotics và tìm hiểu chương trình Học bổng Nguyễn Văn Đạo 2027 (50% - 70% - 100% học phí) cùng kỳ thực tập doanh nghiệp OJT từ học kỳ 6!\n\n" +
      CTA_LINE_PLAIN,
    video_caption_html:
      "<p><strong>【RECAP WORKSHOP THPT: TRẢI NGHIỆM VR LAB BÁN DẪN &amp; HỌC BỔNG ĐH FPT 2027】</strong></p>" +
      "<p>Không khí thực tế cực kỳ hào hứng khi các bạn học sinh lớp 12 trực tiếp đeo kính VR khám phá khuôn viên 5 cơ sở, điều khiển cánh tay Robotics và tìm hiểu chương trình <strong>Học bổng Nguyễn Văn Đạo 2027 (50% - 70% - 100% học phí)</strong> cùng kỳ thực tập doanh nghiệp OJT từ học kỳ 6!</p>" +
      CTA_LINE_HTML,
    credit_topup_qty: "10",

    // Ad-hoc Creation Packs (khi Hội đồng yêu cầu tạo mới tại chỗ)
    campaign_name: "Chiến dịch Tuyển sinh Đợt 2 ĐH FPT 2027: Trải nghiệm Lab Bán dẫn & Ngày hội Open Day",
    campaign_strategy:
      "Triển khai truyền thông đa kênh 4 tuần trên Facebook, Instagram, TikTok và Threads tập trung vào 3 trụ cột: (1) Trải nghiệm thực tế phòng Lab Vi mạch bán dẫn & AI tại 5 cơ sở; (2) Chính sách Học bổng Nguyễn Văn Đạo 50%-70%-100%; (3) Kỳ thực tập doanh nghiệp OJT từ học kỳ 6 tại FPT Software.",
    quick_task_name: "[Tuần 3 - Phát sinh] Tổng hợp lịch xe đưa đón học sinh THPT dự Ngày hội FPTU Open Day 2027",
    quick_task_desc:
      "Bài thông báo chi tiết 08 điểm đón xe buýt miễn phí dành cho học sinh lớp 12 và phụ huynh tham gia trải nghiệm phòng Lab Thiết kế Vi mạch bán dẫn, thư viện xanh và tư vấn Học bổng Nguyễn Văn Đạo năm 2027.",
    survey_title: "Khảo sát nhu cầu tham quan Lab Vi mạch Bán dẫn & Tư vấn Học bổng ĐH FPT 2027",
    survey_intro:
      "Phiếu đăng ký và khảo sát nguyện vọng dành cho học sinh lớp 12 tham dự chuỗi trải nghiệm thực tế công nghệ Bán dẫn, AI và xét Học bổng Nguyễn Văn Đạo năm 2027 tại Trường Đại học FPT.",
    survey_q1: "Bạn quan tâm nhất đến nhóm ngành đào tạo nào tại Trường Đại học FPT năm 2027?",
    survey_q2: "Bạn dự định đăng ký tìm hiểu cơ sở đào tạo nào của Trường Đại học FPT trong mùa tuyển sinh 2027?",
    guest_survey_answer: "Mình là học sinh lớp 12 muốn đăng ký tham quan phòng Lab Vi mạch bán dẫn, tìm hiểu Học bổng Nguyễn Văn Đạo 2027 và lộ trình thực tập doanh nghiệp OJT từ học kỳ 6.",
    guest_package_note: "Phía Trường Đại học FPT đồng ý phương án 4 tuần, đề nghị bổ sung chi tiết lịch chuỗi Workshop THPT tư vấn Học bổng Nguyễn Văn Đạo đợt 1 trước khi chốt hợp đồng.",
    partner_name: "Chuyên trang Giáo dục - Báo Tuổi Trẻ Online",
    partner_type: "Báo chí",
    partner_contact: "Nhà báo Trần Minh Hoàng",
    partner_email: "doitac@example.test",
    partner_phone: "0900000000",
    partner_website: "https://tuoitre.vn/giao-duc.htm",
    partner_notes:
      "Phụ trách đăng tải tuyến bài chuyên sâu về chương trình Học bổng Nguyễn Văn Đạo và mô hình thực tập doanh nghiệp OJT mùa tuyển sinh 2027 (SLA duyệt bài 24h).",
    video_script_idea:
      "Giới thiệu bình giữ nhiệt FPTU và không khí trải nghiệm Lab Bán dẫn & Học bổng ĐH FPT 2027 với góc quay cận cảnh sắc nét, nhịp cắt nhanh 3 giây mỗi phân cảnh.",
    chat_manager_coord:
      "Đã cập nhật tiêu chí nghiệm thu Subtask Viết content bài Tuần 3 (nhấn mạnh 3 mức Học bổng Nguyễn Văn Đạo 50% - 70% - 100% và kỳ thực tập doanh nghiệp OJT học kỳ 6). Nhờ team gắn ảnh Ambassador 4:5 và nộp bản thảo để duyệt nội bộ nhé!",
    chat_creator_handoff:
      "Mình đã gắn ảnh Ambassador 4:5 và nộp bản thảo Caption bài Tuần 3 đạt kiểm duyệt an toàn ngôn từ (FR 3.6.33). Nhờ Manager kiểm tra và duyệt nội bộ giúp mình nhé!",
    client_request_title:
      "Đề xuất bài thông báo Lịch tư vấn trực tuyến Học bổng Nguyễn Văn Đạo đợt 1 năm 2027",
    client_request_desc:
      "Ban Tuyển sinh Đại học FPT đề nghị SE08 Digital Agency biên soạn bài đăng đa kênh giới thiệu khung giờ tư vấn trực tuyến xét Học bổng Nguyễn Văn Đạo (50%, 70%, 100% học phí) và giải đáp lộ trình thực tập doanh nghiệp OJT học kỳ 6 cho học sinh lớp 12."
  };

  /**
   * 5 gói tạo mới tại chỗ cho Tab 2 của Popup
   */
  const QA_LINKS = [
    { label: "Video ngắn Reels/TikTok (/editor)", role: "Creator", route: "/workspaces/{workspace_id}/editor?taskId={video_task_id}" },
    { label: "AI TVC Sản phẩm (Studio Video · Create)", role: "Creator", route: "/workspaces/{workspace_id}/studio?media=video&subtab=create&createMode=product" },
    { label: "Trình dựng Video Space (Studio · Compose)", role: "Creator", route: "/workspaces/{workspace_id}/studio?media=video&subtab=compose" },
    { label: "Sự kiện FPTU Open Day (/event)", role: "Creator", route: "/workspaces/{workspace_id}/tasks/{event_task_id}/event" },
    { label: "Chuỗi Workshop THPT (/workshop)", role: "Creator", route: "/workspaces/{workspace_id}/tasks/{workshop_task_id}/workshop" },
    { label: "PR Báo chí VnExpress (/press)", role: "Creator", route: "/workspaces/{workspace_id}/tasks/{press_task_id}/press" },
    { label: "Booking KOL Schannel (/kol)", role: "Creator", route: "/workspaces/{workspace_id}/tasks/{kol_task_id}/kol" },
    { label: "Bản tin Email (/newsletter)", role: "Creator", route: "/workspaces/{workspace_id}/tasks/{newsletter_task_id}/newsletter" },
    { label: "AI Studio: Xu hướng MXH (Redis Live)", role: "Manager", route: "/ai-studio/trends" },
    { label: "Xu hướng khớp Brand DNA & KOL (/trends)", role: "Manager", route: "/workspaces/{workspace_id}/trends" },
    { label: "AI Studio: Kho Tri thức RAG ĐH FPT", role: "Manager", route: "/ai-studio/knowledge-base" },
    { label: "AI Studio: Đại sứ ảo Khóa K23", role: "Creator", route: "/ai-studio/ambassadors" },
    { label: "Kênh Chat Phối hợp Thành viên (/chat)", role: "Creator", route: "/workspaces/{workspace_id}/chat" },
    { label: "Điều phối Yêu cầu Khách hàng (/requests)", role: "Manager", route: "/workspaces/{workspace_id}/requests" },
    { label: "Quản trị Thành viên Workspace (/members)", role: "Owner", route: "/workspaces/{workspace_id}/members" },
    { label: "Cổng Nghiệm thu Khách hàng (/portal)", role: "Client", route: "/workspaces/{workspace_id}/portal" },
    { label: "Kho Lưu trữ Riêng Client Vault (/library)", role: "Client", route: "/workspaces/{workspace_id}/library" },
    { label: "Danh bạ 10 Đối tác Báo chí & KOL", role: "Owner", route: "/agency/{agency_id}/collaborators" },
    { label: "Link Chào giá Gói công khai (Guest)", role: "Guest", route: "/packages/share/goi-tuyen-sinh-dh-fpt-2027" },
    { label: "Biểu mẫu Khảo sát THPT công khai (Guest)", role: "Guest", route: "/public/surveys/khao-sat-chon-nganh-fptu-2027" },
    { label: "Học viện BrandHub Academy (/academy)", role: "Guest", route: "/academy" },
    { label: "Quản trị 6 Gói cước (/admin?view=plans)", role: "Admin", route: "/admin?view=plans" },
    { label: "Bảng giá Tín dụng AI (/admin/credit-prices)", role: "Admin", route: "/admin/credit-prices" }
  ];

  const DEMO_LINKS = [
    { label: "Personal Studio · Clip mở màn Solo", role: "Owner", route: "/workspaces/{personal_ws_id}/editor?taskId={solo_task_id}&step=production" },
    { label: "Gói truyền thông", role: "Owner", route: "/agency/{agency_id}/media-packages" },
    { label: "Chiến dịch tuyển sinh 4 tuần", role: "Manager", route: "/workspaces/{workspace_id}/campaigns" },
    { label: "Công việc và Subtask", role: "Manager", route: "/workspaces/{workspace_id}/tasks" },
    { label: "Công việc và Subtask", role: "Creator", route: "/workspaces/{workspace_id}/tasks" },
    { label: "Thiết kế khảo sát THPT", role: "Creator", route: "/workspaces/{workspace_id}/tasks/{survey_task_id}/survey" },
    { label: "Brief bài ảnh Tuần 3", role: "Creator", route: "/workspaces/{workspace_id}/editor?taskId={task_id}&step=brief" },
    { label: "Tạo ảnh Ambassador và ghép sản phẩm", role: "Creator", route: "/workspaces/{workspace_id}/studio?media=image&taskId={task_id}" },
    { label: "Gắn ảnh và nộp phần Media", role: "Creator", route: "/workspaces/{workspace_id}/editor?taskId={task_id}&step=production" },
    { label: "AI Caption, hashtag và kiểm duyệt", role: "Creator", route: "/workspaces/{workspace_id}/editor?taskId={task_id}&step=caption" },
    { label: "Kết quả duyệt và lịch sử phiên bản", role: "Creator", route: "/workspaces/{workspace_id}/editor?taskId={task_id}&step=review" },
    { label: "Quay & Tư liệu video ngắn Tuần 3", role: "Creator", route: "/workspaces/{workspace_id}/editor?taskId={video_task_id}&step=production" },
    { label: "Dựng Video ngắn Tuần 3 (Node & CapCut)", role: "Creator", route: "/workspaces/{workspace_id}/editor?taskId={video_task_id}&step=editing" },
    { label: "Caption và hashtag video ngắn", role: "Creator", route: "/workspaces/{workspace_id}/editor?taskId={video_task_id}&step=caption" },
    { label: "Video Space của công việc", role: "Creator", route: "/workspaces/{workspace_id}/tasks/{video_task_id}/video?subtab=create" },
    { label: "Duyệt bài Tuần 3 · Tầng Agency", role: "Manager", route: "/workspaces/{workspace_id}/task-approvals?task={task_id}" },
    { label: "Giao tiếp Kênh Chat Chiến dịch (/chat)", role: "Manager", route: "/workspaces/{workspace_id}/chat" },
    { label: "Yêu cầu Nội dung Client ↔ Agency (/requests)", role: "Client", route: "/workspaces/{workspace_id}/requests" },
    { label: "Duyệt bài Tuần 3 · Cổng Khách hàng (/portal)", role: "Client", route: "/workspaces/{workspace_id}/portal" },
    { label: "Duyệt bài Tuần 3 · Điền góp ý trả Caption", role: "Client", route: "/workspaces/{workspace_id}/task-approvals?task={task_id}" },
    { label: "Kết nối bốn nền tảng xuất bản", role: "Manager", route: "/workspaces/{workspace_id}/social-accounts" },
    { label: "Xuất bản bài ảnh Tuần 3", role: "Manager", route: "/workspaces/{workspace_id}/posts/{post_id}" },
    { label: "Lịch đăng 4 tuần", role: "Creator", route: "/workspaces/{workspace_id}/calendar" },
    { label: "Bảng điều khiển chiến dịch", role: "Creator", route: "/workspaces/{workspace_id}/dashboard" },
    { label: "Nạp AI Credit bằng VietQR", role: "Owner", route: "/agency/{agency_id}/credit" },
    { label: "Doanh thu và giao dịch VietQR", role: "Admin", route: "/admin?view=revenue" },
    { label: "Hàng đợi kiểm duyệt nội dung", role: "Admin", route: "/admin?view=moderation" },
    { label: "Gói thuê bao", role: "Owner", route: "/subscription/plans" },
    ...QA_LINKS
  ];

  /**
   * Lộ trình chuẩn 2 máy (B0 Video Async Kickoff -> B1..B12 -> Show Video Published)
   * Hỗ trợ đầy đủ cả 5 bước Video Editor (brief, production, editing, caption, review)
   * và 4 bước Image Post Editor (brief, production, caption, review).
   */
  function getEditorStepKey(searchParams) {
    const params =
      searchParams && typeof searchParams.get === "function"
        ? searchParams
        : new URLSearchParams(String(searchParams || ""));
    const sec = params.get("section") || "";
    if (sec === "POST.BRIEF" || sec === "VIDEO.SCRIPT" || sec === "SHORT_VIDEO.SCRIPT") return "brief";
    if (sec === "VIDEO.EDIT") return "editing";
    if (sec === "POST.MEDIA" || sec === "VIDEO.SHOOT") return "production";
    if (sec === "POST.CAPTION" || sec === "VIDEO.CAPTION") return "caption";
    if (sec === "POST.CHANNELS" || sec === "VIDEO.CHANNELS") return "review";
    const step = params.get("step") || "";
    if (
      step === "brief" ||
      step === "production" ||
      step === "editing" ||
      step === "caption" ||
      step === "review"
    ) {
      return step;
    }
    if (!params.has("step") && params.get("tool") === "timeline") return "editing";
    if (params.get("trendId")) return "caption";
    return "brief";
  }

  function resolveRoute(template, customIds) {
    const ids = Object.assign({}, DEFAULT_IDS, customIds || {});
    return String(template || "").replace(/\{([a-z_]+)\}/g, function (_, key) {
      return ids[key] || DEFAULT_IDS[key] || "";
    });
  }

  /**
   * Nhận diện ngữ cảnh màn hình từ pathname + search để hiển thị ĐÚNG các nút cần thiết nhất (Zero-Clutter, Zero-Truncate).
   */
  function screenForRoute(pathname, search, ids, extraOpts) {
    const p = String(pathname || "");
    const q = String(search || "");

    if (p.startsWith("/login")) {
      return {
        stepBadge: "Login",
        screenTitle: "Đăng nhập BrandHub",
        roleHint: "Guest",
        actions: []
      };
    }

    if (/\/agency\/[^/]+\/media-packages/.test(p)) {
      return {
        stepBadge: "B1",
        screenTitle: "Gói truyền thông",
        roleHint: "Owner",
        actions: [
          { id: "B1_CREATE_PACKAGE", label: "Điền Gói Thạc sĩ FPT (85M)", sub: "Tên, 85M, 4 tuần, mô tả & 5 hạng mục", primary: true }
        ],
        copyChips: [
          { label: "Tên gói", valueKey: "pkg_name" },
          { label: "Mô tả gói", valueKey: "pkg_desc" }
        ]
      };
    }

    if (/^\/workspaces\/[^/]+\/campaigns\/?$/.test(p)) {
      return {
        stepBadge: "B2",
        screenTitle: "Chiến dịch 4 tuần",
        roleHint: "Owner · Manager",
        actions: [
          { id: "AD_HOC_OUT_OF_SCOPE", label: "Điền việc phát sinh ngoài gói", sub: "Bước 2 -> xác nhận -> điền 3 trường", primary: true }
        ],
        copyChips: [
          { label: "Tên phát sinh", valueKey: "out_of_scope_title" },
          { label: "Mô tả", valueKey: "out_of_scope_desc" },
          { label: "Tiêu chí", valueKey: "out_of_scope_criteria" }
        ]
      };
    }

    if (/\/workspaces\/[^/]+\/tasks\/[^/]+\/survey/.test(p)) {
      return {
        stepBadge: "Q&A",
        screenTitle: "Thiết kế Khảo sát",
        roleHint: "Owner · Manager · Creator",
        actions: [
          { id: "AD_HOC_SURVEY", label: "Điền Khảo sát Lab Bán dẫn", sub: "Tiêu đề, lời giới thiệu & câu hỏi", primary: true }
        ],
        copyChips: [
          { label: "Tiêu đề Khảo sát", valueKey: "survey_title" },
          { label: "Lời giới thiệu", valueKey: "survey_intro" }
        ]
      };
    }

    if (/\/workspaces\/[^/]+\/tasks/.test(p) && !/\/(event|workshop|press|kol|newsletter|video|survey)/.test(p)) {
      return {
        stepBadge: "B3",
        screenTitle: "Công việc & Subtask",
        roleHint: "Owner · Manager · Creator",
        actions: [
          { id: "B4_SUBTASK_NOTE", label: "Điền Mô tả & Tiêu chí Subtask", sub: "Tự mở Subtask Viết content & điền 2 ô", primary: true },
          { id: "AD_HOC_QUICK_TASK", label: "Điền Tạo nhanh Công việc", sub: "Bài đăng Ảnh, 3 kênh, lịch xe Open Day" },
          { id: "CREATOR_OPEN_FLAGSHIP_TASK", label: "Mở Chi tiết Bài Tuần 3", sub: "Mở ngăn yêu cầu & tiêu chí Subtask được giao", primary: true },
          { id: "POST_TRACK_SYNC", label: "Đồng bộ Công việc được giao ↻", sub: "Làm mới tiến độ & Subtask không cần F5" }
        ],
        copyChips: [
          { label: "Mô tả Subtask", valueKey: "subtask_desc" },
          { label: "Tiêu chí Subtask", valueKey: "subtask_criteria" }
        ]
      };
    }

    if (/\/workspaces\/[^/]+\/tasks\/[^/]+\/video/.test(p) || (/\/workspaces\/[^/]+\/studio/.test(p) && q.includes("media=video"))) {
      return {
        stepBadge: "B0 · Video",
        screenTitle: "Dựng video",
        roleHint: "Owner · Manager · Creator",
        actions: [
          { id: "VIDEO_AUTO_EDIT_PROMPT", label: "Điền lệnh Auto-Edit Hiệu ứng", sub: "Điền câu lệnh dựng Reels 9:16", primary: true },
          { id: "VIDEO_SWITCH_SUBTAB", label: "Đổi Edit video ↔ Tạo video", sub: "Chuyển giữa CapCut Timeline & Tạo video AI" }
        ],
        copyChips: [
          { label: "Lệnh Auto-Edit", valueKey: "video_auto_edit_prompt" },
          { label: "Caption Video", valueKey: "video_caption_clean" }
        ]
      };
    }

    if (/\/workspaces\/[^/]+\/studio/.test(p) && !q.includes("media=video")) {
      return {
        stepBadge: "B4 · Studio",
        screenTitle: "Ambassador FPT & Ghép ảnh",
        roleHint: "Owner · Manager · Creator",
        actions: [
          { id: "STUDIO_OPEN_AMBASSADOR_PRESETS", label: "Chọn Ambassador FPT có sẵn", sub: "Mở Kho tài nguyên → Mẫu để chọn chân dung FPT đã chuẩn bị", primary: true },
          { id: "STUDIO_AD_COMPOSER_FPTU", label: "Ghép sản phẩm 4:5 (Bình FPTU)", sub: "Tab Ghép sản phẩm -> 4:5 Feed -> điền prompt chuẩn" },
          { id: "STUDIO_ATTACH_TO_TASK", label: "Gắn ảnh vào Bài → Sang Nộp Media", sub: "Gắn ảnh đầu ra vào [Tuần 3 - Bài trọng điểm] & chuyển Editor" }
        ],
        copyChips: [
          { label: "Mô tả Avatar K23", valueKey: "avatar_k23_prompt" },
          { label: "Prompt Ghép 4:5", valueKey: "studio_ad_composer_prompt" }
        ]
      };
    }

    if (/\/ai-studio\/ambassadors/.test(p)) {
      return {
        stepBadge: "B4 · Avatar",
        screenTitle: "Đại sứ AI Thương hiệu",
        roleHint: "Owner · Manager · Creator",
        actions: [
          { id: "AMBASSADOR_CREATE_MODAL", label: "Điền mẫu tạo Ambassador AI", sub: "Điền tên và mô tả K23, sau đó người demo bấm Tạo", primary: true }
        ],
        copyChips: [
          { label: "Tên Đại sứ K23", valueKey: "ambassador_name_k23" },
          { label: "Mô tả Avatar", valueKey: "avatar_k23_prompt" },
          { label: "Prompt Ghép 4:5", valueKey: "studio_ad_composer_prompt" }
        ]
      };
    }

    if (/\/workspaces\/[^/]+\/editor/.test(p)) {
      const editorStep = getEditorStepKey(q);
      const taskParams = new URLSearchParams(q);
      const taskId = taskParams.get("taskId") || taskParams.get("task") || "";
      const videoTaskId = (ids && ids.video_task_id) || DEFAULT_IDS.video_task_id;
      const soloTaskId = (ids && ids.solo_task_id) || DEFAULT_IDS.solo_task_id;
      const personalWsId = (ids && ids.personal_ws_id) || DEFAULT_IDS.personal_ws_id;
      const isVideoDom = Boolean((extraOpts && extraOpts.isVideoDom) || (ids && ids.isVideoDom));
      const isVideoTask =
        isVideoDom ||
        taskId === videoTaskId ||
        taskId === soloTaskId ||
        (p.includes("/workspaces/" + personalWsId + "/editor") && Boolean(taskId)) ||
        editorStep === "editing" ||
        taskParams.get("tool") === "timeline" ||
        taskParams.get("media") === "video" ||
        /^(VIDEO|SHORT_VIDEO)\./.test(taskParams.get("section") || "");

      if (isVideoTask) {
        let videoStepTitle = "1. Ý tưởng & Kịch bản Video";
        let videoBadge = "B0 · Bước 1";
        let videoActions = [];

        if (editorStep === "brief") {
          videoBadge = "B0 · Bước 1";
          videoStepTitle = "1. Ý tưởng & Kịch bản Video";
          videoActions = [
            { id: "VIDEO_BRIEF_SCRIPT", label: "Điền/Kiểm tra Kịch bản Video", sub: "Kiểm tra phân cảnh VIDEO.SCRIPT hoặc sang Bước 2 nếu đã duyệt", primary: true },
            { id: "EDITOR_GO_PRODUCTION", label: "Sang Bước 2: Quay & Tư liệu →", sub: "Chuyển sang khung Quay cảnh & Shoot-to-Publish" },
            { id: "EDITOR_GO_EDITING", label: "Sang Bước 3: Dựng Video →", sub: "Mở trình dựng Node-Flow & CapCut Timeline" }
          ];
        } else if (editorStep === "production") {
          videoBadge = "B0 · Bước 2";
          videoStepTitle = "2. Quay & Tư liệu";
          videoActions = [
            { id: "VIDEO_SHOOT_TO_PUBLISH", label: "Shoot-to-Publish · Làm hết", sub: "Cuộn tới khung Quay phân cảnh & nút Làm hết", primary: true },
            { id: "VIDEO_OPEN_CAMERA_HUD", label: "Mở Plugin Máy ảnh Canon / Sony", sub: "Mở bảng chọn ô cảnh S01..S03, Watermark & 4 kênh xuất bản" },
            { id: "EDITOR_GO_EDITING", label: "Sang bước Dựng Video (Node & CapCut) →", sub: "Chuyển sang Bước 3 · Dựng Video đa lớp" },
            { id: "EDITOR_GO_CAPTION", label: "Sang Bước 4: Caption & xem trước →", sub: "Chuyển tới phần VIDEO.CAPTION & 6 Hashtags" }
          ];
        } else if (editorStep === "editing") {
          videoBadge = "B0 · Bước 3";
          videoStepTitle = "3. Dựng Video (Node & CapCut)";
          videoActions = [
            { id: "VIDEO_AUTO_EDIT_PROMPT", label: "Điền lệnh Auto-Edit Hiệu ứng", sub: "Điền câu lệnh dựng Reels 9:16 vào Video Space", primary: true },
            { id: "VIDEO_SWITCH_SUBTAB", label: "Đổi Edit video ↔ Tạo video", sub: "Chuyển giữa Edit video (CapCut) & Tạo video (Node-Flow)" },
            { id: "EDITOR_GO_CAPTION", label: "Sang Bước 4: Caption & xem trước →", sub: "Đi tới phần soạn Caption Video & 6 Hashtags" }
          ];
        } else if (editorStep === "caption") {
          videoBadge = "B0 · Bước 4";
          videoStepTitle = "4. Caption & Xem trước Video";
          videoActions = [
            { id: "VIDEO_CAPTION_FULL", label: "Điền Caption Video + 6 Hashtags", sub: "Điền VIDEO.CAPTION + gắn đủ 6 thẻ chiến dịch", primary: true },
            { id: "EDITOR_SUBMIT_CAPTION", label: "Lưu & Nộp Caption → Bước 5", sub: "Lưu & Nộp phần VIDEO.CAPTION -> sang Duyệt & Đăng" },
            { id: "EDITOR_GO_EDITING", label: "Quay lại Bước 3: Dựng Video", sub: "Mở lại trình dựng Edit video & Tạo video" }
          ];
        } else {
          videoBadge = "B0 · Bước 5";
          videoStepTitle = "5. Duyệt & Đăng Video";
          videoActions = [
            { id: "B8_INTERNAL_APPROVE", label: "Tự duyệt nhanh / Duyệt nội bộ", sub: "Bấm Tự duyệt Solo hoặc duyệt nội bộ & đồng bộ", primary: true },
            { id: "EDITOR_SYNC_REVIEW", label: "Đồng bộ trạng thái duyệt ↻", sub: "Cập nhật kết quả xuất bản mới nhất không cần F5" },
            { id: "EDITOR_GO_CAPTION", label: "Quay lại Bước 4: Sửa Caption", sub: "Chuyển về tab Caption & xem trước" }
          ];
        }

        return {
          stepBadge: videoBadge,
          screenTitle: videoStepTitle,
          roleHint: "Owner · Manager · Creator",
          actions: videoActions,
          copyChips: [
            { label: "Lệnh Auto-Edit", valueKey: "video_auto_edit_prompt" },
            { label: "Caption Video", valueKey: "video_caption_clean" },
            { label: "6 Hashtags", valueKey: "hashtags_joined" }
          ]
        };
      }

      if (editorStep === "brief") {
        return {
          stepBadge: "B4 · Bước 1",
          screenTitle: "1. Brief & Nghiên cứu",
          roleHint: "Owner · Manager · Creator",
          actions: [
            { id: "B6_BRIEF_SECTION", label: "Điền Brief (hoặc sang Bước 2)", sub: "Điền POST.BRIEF & nguồn tham khảo; nếu đã duyệt -> sang Sản xuất", primary: true },
            { id: "EDITOR_GO_PRODUCTION", label: "Sang Bước 2: Sản xuất Ảnh →", sub: "Mở không gian Ảnh & Ambassador trong bài Tuần 3" },
            { id: "EDITOR_OPEN_STUDIO_IMAGE", label: "Mở Studio Ảnh (Gắn sẵn Task) ↗", sub: "Tạo Avatar K23 & Ghép bình FPTU 4:5 Feed" },
            { id: "EDITOR_GO_CAPTION", label: "Sang Bước 3: Soạn AI Caption →", sub: "Đi thẳng tới bước Caption & kiểm duyệt PhoBERT" }
          ],
          copyChips: [
            { label: "Ghi chú Brief", valueKey: "brief_notes" },
            { label: "Mô tả Avatar K23", valueKey: "avatar_k23_prompt" },
            { label: "Prompt Ghép 4:5", valueKey: "studio_ad_composer_prompt" }
          ]
        };
      }

      if (editorStep === "production") {
        return {
          stepBadge: "B4 · Bước 2",
          screenTitle: "2. Sản xuất Ảnh & Avatar",
          roleHint: "Owner · Manager · Creator",
          actions: [
            { id: "STUDIO_CREATE_AVATAR", label: "Điền mẫu tạo Ambassador AI", sub: "Mở Tạo ảnh bằng AI → Tạo người mẫu và điền mô tả. Người demo bấm Tạo", primary: true },
            { id: "STUDIO_AD_COMPOSER_FPTU", label: "Ghép sản phẩm 4:5 (Bình FPTU)", sub: "Tự mở Ghép sản phẩm -> chọn 4:5 Feed & điền prompt FPTU" },
            { id: "EDITOR_SUBMIT_MEDIA", label: "Lưu & Nộp Media → Bước 3", sub: "Gắn ảnh (nếu có), Lưu & Nộp POST.MEDIA -> sang Caption" },
            { id: "EDITOR_OPEN_STUDIO_IMAGE", label: "Mở Studio Ảnh toàn màn hình ↗", sub: "Mở Phòng sáng tạo Ảnh rộng (đã gắn sẵn Task Tuần 3)" }
          ],
          copyChips: [
            { label: "Mô tả Avatar K23", valueKey: "avatar_k23_prompt" },
            { label: "Prompt Ghép 4:5", valueKey: "studio_ad_composer_prompt" },
            { label: "Chủ đề AI", valueKey: "ai_topic" }
          ]
        };
      }

      if (editorStep === "review") {
        return {
          stepBadge: "B9 · Bước 4",
          screenTitle: "4. Duyệt & Đăng",
          roleHint: "Owner · Manager · Creator",
          actions: [
            { id: "EDITOR_SYNC_REVIEW", label: "Đồng bộ kết quả duyệt 2 tầng ↻", sub: "Cập nhật huy hiệu FINISHED & 5/5 Subtask không cần F5", primary: true },
            { id: "B8_INTERNAL_APPROVE", label: "Tự duyệt nhanh / Duyệt nội bộ", sub: "Bấm Tự duyệt Solo (Personal Studio) hoặc duyệt phần chờ" },
            { id: "EDITOR_OPEN_DIFF", label: "Mở Lịch sử & Diff v1 ↔ v2", sub: "So sánh thay đổi từng từ trước Hội đồng" },
            { id: "EDITOR_GO_CAPTION", label: "Quay lại Bước 3: Sửa Caption", sub: "Chuyển sang tab Caption & xem trước" }
          ],
          copyChips: [
            { label: "Trọn bộ v2", valueKey: "caption_v2_full" },
            { label: "6 Hashtags", valueKey: "hashtags_joined" }
          ]
        };
      }

      return {
        stepBadge: "B5 · Bước 3",
        screenTitle: "3. Caption & Kiểm duyệt",
        roleHint: "Owner · Manager · Creator",
        actions: [
          { id: "B4_AI_CAPTION_FORM", label: "Điền AI Caption (3 phương án)", sub: "4 tùy chọn + Chủ đề Workshop", primary: true },
          { id: "B5_VIOLATION_TEXT", label: "Câu vi phạm (Test FR 3.6.33)", sub: "Kích hoạt cảnh báo an toàn cộng đồng" },
          { id: "B5_CLEAN_V1_FULL", label: "Bản sạch v1 + 6 Hashtags", sub: "Định dạng chuẩn + gắn đủ 6 thẻ + chuẩn bị Nộp" },
          { id: "B8_APPEND_V2", label: "Bổ sung Học bổng & OJT (v2)", sub: "Chèn đoạn 50%–70%–100% & OJT trước CTA" },
          { id: "EDITOR_OPEN_DIFF", label: "Xem Lịch sử & Diff v1 ↔ v2", sub: "Mở bảng đối chiếu từng chữ bản v1 vs v2" }
        ],
        copyChips: [
          { label: "Chủ đề AI", valueKey: "ai_topic" },
          { label: "Câu vi phạm", valueKey: "violation_sample" },
          { label: "Câu vi phạm dự phòng", valueKey: "violation_sample_alternate" },
          { label: "Caption v1", valueKey: "caption_v1_clean" },
          { label: "6 Hashtags", valueKey: "hashtags_joined" },
          { label: "Đoạn thêm v2", valueKey: "caption_v2_addition" },
          { label: "Trọn bộ v2", valueKey: "caption_v2_full" }
        ]
      };
    }

    if (/^\/workspaces\/[^/]+\/chat(?:\/|$)/.test(p)) {
      return {
        stepBadge: "Chat",
        screenTitle: "Giao tiếp Kênh Chat Chiến dịch",
        roleHint: "Owner · Manager · Creator",
        actions: [
          { id: "CHAT_FILL_COORDINATION", label: "Điền tin nhắn Phối hợp Chiến dịch", sub: "Soạn thông báo tiến độ/bàn giao giữa các thành viên (chưa bấm Gửi)", primary: true },
          { id: "POST_TRACK_SYNC", label: "Đồng bộ Tin nhắn Mới nhất ↻", sub: "Cập nhật kênh chat & thông báo không cần F5" }
        ],
        copyChips: [
          { label: "Tin nhắn Manager", valueKey: "chat_manager_coord" },
          { label: "Tin nhắn Creator", valueKey: "chat_creator_handoff" }
        ]
      };
    }

    if (/^\/workspaces\/[^/]+\/requests(?:\/|$)/.test(p)) {
      return {
        stepBadge: "Request",
        screenTitle: "Yêu cầu Nội dung Client ↔ Agency",
        roleHint: "Owner · Manager · Client",
        actions: [
          { id: "CLIENT_FILL_CONTENT_REQUEST", label: "Điền Yêu cầu Nội dung ĐH FPT", sub: "Mở form, điền tiêu đề, mô tả & chọn 3 kênh", primary: true },
          { id: "POST_TRACK_SYNC", label: "Đồng bộ Danh sách Yêu cầu ↻", sub: "Cập nhật yêu cầu mới nhất giữa Client & Agency" }
        ],
        copyChips: [
          { label: "Tiêu đề Yêu cầu", valueKey: "client_request_title" },
          { label: "Mô tả Yêu cầu", valueKey: "client_request_desc" }
        ]
      };
    }

    if (/^\/(?:workspaces|agency)\/[^/]+\/members(?:\/|$)/.test(p) || /^\/invitations(?:\/|$)/.test(p)) {
      return {
        stepBadge: "Team",
        screenTitle: "Thành viên & Lời mời Cộng tác",
        roleHint: "Owner · Manager · Creator · Client",
        actions: [
          { id: "POST_TRACK_SYNC", label: "Đồng bộ Thành viên & Lời mời ↻", sub: "Cập nhật danh sách vai trò và lời mời mới nhất", primary: true }
        ]
      };
    }

    if (/^\/workspaces\/[^/]+\/(task-approvals|portal)/.test(p)) {
      const isPortal = /\/portal(?:\/|$)/.test(p);
      return {
        stepBadge: "B6–B9",
        screenTitle: isPortal ? "Cổng Nghiệm thu Khách hàng" : "Phê duyệt 2 tầng",
        roleHint: "Owner · Manager · Client",
        actions: [
          { id: "B9_CLIENT_RETURN_MODAL", label: "Điền góp ý trả Caption", sub: "Yêu cầu bổ sung Học bổng 2027 & OJT", primary: true },
          { id: "B7_MANAGER_UNLOCK_V2", label: "Mở khóa sửa Caption v2", sub: "Mở lại phần Caption cho Creator sau khi Client trả bài" },
          { id: "APPROVAL_QUEUE_SYNC", label: "Đồng bộ Hàng đợi Phê duyệt ↻", sub: "Cập nhật bài nộp mới nhất giữa Máy Trung & Máy Lộc không cần F5" }
        ],
        copyChips: [
          { label: "Góp ý trả Caption", valueKey: "client_reject_note" }
        ]
      };
    }

    if (/^\/public\/surveys\/[^/]+/.test(p)) {
      return {
        stepBadge: "Guest · Survey",
        screenTitle: "Phiếu Khảo sát THPT Công khai",
        roleHint: "Guest · Owner · Manager · Creator · Client · Admin",
        actions: [
          { id: "GUEST_FILL_SURVEY", label: "Điền mẫu Học sinh 2k9 (Chưa bấm Gửi)", sub: "Chọn ngành Bán dẫn/AI, cơ sở & câu hỏi OJT học kỳ 6", primary: true }
        ],
        copyChips: [
          { label: "Câu hỏi học sinh", valueKey: "guest_survey_answer" }
        ]
      };
    }

    if (/^\/packages\/share\/[^/]+/.test(p)) {
      return {
        stepBadge: "Guest · Package",
        screenTitle: "Chào giá Gói Truyền thông Công khai",
        roleHint: "Guest · Owner · Manager · Creator · Client · Admin",
        actions: [
          { id: "GUEST_PACKAGE_PROPOSAL", label: "Xem Xác nhận & Chép Góp ý Gói", sub: "Cuộn tới thanh xác nhận cuối báo giá & chép ghi chú từ phía ĐH FPT", primary: true }
        ],
        copyChips: [
          { label: "Ghi chú đàm phán", valueKey: "guest_package_note" }
        ]
      };
    }

    if (/^\/workspaces\/[^/]+\/posts\/[^/]+/.test(p)) {
      return {
        stepBadge: "B10 · Publish",
        screenTitle: "Theo dõi & Xuất bản Đa kênh",
        roleHint: "Owner · Manager · Creator",
        actions: [
          { id: "POST_TRACK_SYNC", label: "Đồng bộ Trạng thái Đăng 4 Kênh ↻", sub: "Làm mới trạng thái xuất bản & tương tác Facebook/IG/TikTok/Threads", primary: true }
        ],
        copyChips: [
          { label: "Trọn bộ v2", valueKey: "caption_v2_full" },
          { label: "6 Hashtags", valueKey: "hashtags_joined" }
        ]
      };
    }

    if (/^\/workspaces\/[^/]+\/(calendar|dashboard|analytics|social-accounts)/.test(p) || /^\/agency\/[^/]+\/dashboard/.test(p)) {
      return {
        stepBadge: "B10 · Live",
        screenTitle: "Lịch & Bảng Điều Khiển Chiến Dịch",
        roleHint: "Owner · Manager · Creator · Client",
        actions: [
          { id: "POST_TRACK_SYNC", label: "Đồng bộ Dữ liệu Chiến dịch ↻", sub: "Làm mới Lịch đăng, KPI & kết nối 4 nền tảng không cần F5", primary: true }
        ]
      };
    }

    if (/\/agency\/[^/]+\/credit/.test(p)) {
      return {
        stepBadge: "B11",
        screenTitle: "Ví Tín dụng AI",
        roleHint: "Owner",
        actions: [
          { id: "B11_CREDIT_TOPUP_10", label: "Điền Nạp 10 Credits (2.000đ)", sub: "Mở Tùy chọn -> điền 10 để sinh VietQR", primary: true }
        ]
      };
    }

    if (/\/agency\/[^/]+\/collaborators/.test(p)) {
      return {
        stepBadge: "Q&A",
        screenTitle: "Đối tác Báo chí & KOL",
        roleHint: "Owner",
        actions: [
          { id: "AD_HOC_PARTNER", label: "Điền Báo Tuổi Trẻ Online", sub: "Báo chí + 6 thông tin liên hệ", primary: true }
        ]
      };
    }

    if (p === "/subscription/plans" || /^\/workspaces\/[^/]+\/library\/?$/.test(p)) {
      const plans = p === "/subscription/plans";
      return {
        stepBadge: "B11",
        screenTitle: plans ? "Gói thuê bao" : "Thư viện nội dung",
        roleHint: plans ? "Owner" : "Client · Creator · Manager · Owner",
        actions: [{ id: "POST_TRACK_SYNC", label: "Làm mới dữ liệu", sub: "Yêu cầu cập nhật màn hình hiện tại", primary: true }]
      };
    }

    if (/^\/admin(?:\/|$)/.test(p)) {
      const path = p.replace(/\/+$/, "");
      const view = path === "/admin" ? new URLSearchParams(q).get("view") || "overview" : path;
      const titles = {
        overview:"Tổng quan", users:"Người dùng", agency:"Agency", abTesting:"A/B Testing & Hành vi",
        growthHub:"Tăng trưởng", supportInbox:"Hỗ trợ", invoices:"Lịch sử thanh toán",
        email:"Email hệ thống", mailTemplates:"Mẫu email", mailBatches:"Lịch sử gửi", mailSuppressions:"Danh sách chặn",
        crawl:"Cấu hình crawl", trendPipeline:"Cấu hình crawl", trends:"Xu hướng", trendGraph:"Graph Neo4j",
        trendReplay:"Recovery", academy:"Học viện", blog:"Blog", "/admin/guide":"Hướng dẫn",
        "/admin/invoices":"Lịch sử thanh toán", "/admin/system-health":"Sức khỏe hệ thống",
        "/admin/workspace-templates":"Mẫu Workspace"
      };
      if (!["plans", "/admin/credit-prices", "moderation", "revenue"].includes(view)) {
        const title = Object.prototype.hasOwnProperty.call(titles, view) ? titles[view] : "Trang Admin";
        return {
          stepBadge:"Admin", screenTitle:title, roleHint:"Admin",
          actions:[
            {id:"ADMIN_SYNC_DASHBOARD", label:"Làm mới · " + title, sub:"Yêu cầu cập nhật dữ liệu đang hiển thị", primary:true},
            {id:"ADMIN_GO_REVENUE", label:"Mở Doanh thu", sub:"Xem đối soát SePay"},
            {id:"ADMIN_GO_MODERATION", label:"Mở Kiểm duyệt", sub:"Xem hàng đợi"}
          ]
        };
      }
      if (view === "plans" || view === "/admin/credit-prices") {
        return {
          stepBadge: "Admin",
          screenTitle: view === "plans" ? "Gói thuê bao" : "Bảng giá AI Credit",
          roleHint: "Admin",
          actions: [
            { id: "ADMIN_SYNC_DASHBOARD", label: "Làm mới bảng giá", sub: "Cập nhật dữ liệu hiện tại", primary: true },
            { id: "ADMIN_GO_REVENUE", label: "Mở doanh thu", sub: "Đối chiếu giao dịch VietQR" }
          ]
        };
      }
      const isModeration = view === "moderation";
      return {
        stepBadge: isModeration ? "B12" : "Admin",
        screenTitle: isModeration ? "Hàng đợi Kiểm duyệt" : "Doanh thu",
        roleHint: "Admin",
        actions: isModeration
          ? [
              { id: "ADMIN_SYNC_DASHBOARD", label: "Đồng bộ Hàng đợi Kiểm duyệt ↻", sub: "Cập nhật bài chờ kiểm duyệt mới nhất không cần F5", primary: true },
              { id: "ADMIN_GO_REVENUE", label: "Mở Doanh thu & Giao dịch VietQR →", sub: "Chuyển sang bảng đối soát SePay VietQR" }
            ]
          : [
              { id: "ADMIN_SYNC_DASHBOARD", label: "Đồng bộ Doanh thu VietQR ↻", sub: "Yêu cầu cập nhật số liệu SePay trong kỳ", primary: true },
              { id: "ADMIN_GO_MODERATION", label: "Mở Hàng đợi Kiểm duyệt (B12) →", sub: "Chuyển sang màn hình Kiểm duyệt an toàn nội dung" },
              { id: "ADMIN_GO_PLANS", label: "Xem Quản trị 6 Gói cước →", sub: "Mở bảng cấu hình 6 gói thuê bao hệ thống" }
            ]
      };
    }

    return {
      stepBadge: q.includes("view=moderation") ? "B12" : "Kit",
      screenTitle: "Màn hình trình chiếu",
      roleHint: "Sẵn sàng",
      actions: []
    };
  }

  const actionRoles = {
    B4_SUBTASK_NOTE: ["Owner", "Manager"],
    AD_HOC_QUICK_TASK: ["Owner", "Manager"],
    CREATOR_OPEN_FLAGSHIP_TASK: ["Creator"],
    B9_CLIENT_RETURN_MODAL: ["Client"],
    B7_CLIENT_RETURN: ["Client"],
    B7_MANAGER_UNLOCK_V2: ["Owner", "Manager"],
    B8_INTERNAL_APPROVE: ["Owner", "Manager"],
    APPROVAL_QUEUE_SYNC: ["Owner", "Manager", "Client"],
    CLIENT_FILL_CONTENT_REQUEST: ["Client"],
    CHAT_FILL_COORDINATION: ["Owner", "Manager", "Creator"]
  };

  function matchScreenContext(pathname, search, role, ids, extraOpts) {
    const screen = screenForRoute(pathname, search, ids, extraOpts);
    const isLogin = screen.stepBadge === "Login";
    const roleMatches = screen.roleHint.split(" · ").includes(role);
    const actions = screen.actions.filter((action) =>
      isLogin ? role === "Guest" : (actionRoles[action.id]?.includes(role) ?? roleMatches)
    );
    const copyChips = actions.length
      ? (screen.copyChips || []).filter((chip) => chip.valueKey !== "client_reject_note" || role === "Client")
      : [];
    return {
      ...screen,
      stepBadge: isLogin ? "Login" : role || "Kit",
      roleHint: role || "Đang đồng bộ...",
      role: role || null,
      actions,
      copyChips
    };
  }

  root.__BH_DEMO_PRESETS__ = {
    VERSION: KIT_VERSION,
    DEFAULT_IDS: DEFAULT_IDS,
    TEXTS: TEXTS,
    QA_LINKS: QA_LINKS,
    DEMO_LINKS: DEMO_LINKS,
    getEditorStepKey: getEditorStepKey,
    resolveRoute: resolveRoute,
    matchScreenContext: matchScreenContext
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
