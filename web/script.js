/* ==========================================================================
   HỆ THỐNG ÔN TẬP & ĐỀ THI MẪU ĐẢM BẢO CHẤT LƯỢNG PHẦN MỀM (RIPT - PTIT)
   File: script.js — Điều hướng SPA, Tìm kiếm Ctrl+K, Máy tính BVA & V(G),
   và Cơ sở dữ liệu 6 Bộ Đề Thi Mẫu 3 Phần cho 2 Dự Án MeetingMind & S-School
   ========================================================================== */

const PROJECT_DATA = {
  meetingmind: {
    name: "Dự án 1: Hệ thống MEETINGMIND — Trợ lý AI ghi biên bản & Quản lý công việc",
    overviewHtml: `
      <article class="section-card">
        <h3>🗂️ Hồ sơ Tra cứu nhanh Dự án MEETINGMIND (Chuẩn bị vào phòng thi) <span class="badge badge-purple">3 Thành viên • 3 Luồng nối tiếp</span></h3>
        <p><strong>Kiến trúc hệ thống (Microservice):</strong> Giao diện <code>Next.js</code> gọi duy nhất qua <code>api-gateway (NestJS)</code> xác thực JWT token → chuyển tiếp vào <code>core-service</code> (giữ toàn bộ trạng thái nghiệp vụ). Các tác vụ nặng chạy bất đồng bộ qua <code>RabbitMQ</code> gồm <code>ai-worker</code> (chép lời, phân tích AI) và <code>integration-service</code> (đồng bộ 2 chiều Trello ~15s, gửi thông báo Telegram). Tệp âm thanh lưu trên <code>MinIO</code>, CSDL <code>PostgreSQL</code> tách schema riêng, áp dụng <strong>Outbox Pattern &amp; khoá <code>idempotencyKey</code></strong> chống xử lý/tạo bản ghi trùng.</p>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Thành viên &amp; Mã SV</th>
                <th>Luồng phụ trách</th>
                <th>Truy vết BR / FR / UC / BPMN</th>
                <th>API &amp; Bảng CSDL trọng tâm</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Trần Đức Định</strong><br/><code>B23DCCC038</code> (33%)</td>
                <td><strong>Luồng 1:</strong> Tải tệp ghi âm &amp; sinh biên bản nháp AI (+ Kiến trúc chung)</td>
                <td><code>BR-07</code> • <code>FR-12</code> • <code>UC-09</code> • <code>BPMN-11</code><br/>Thông báo: <code>MSG-20</code></td>
                <td><code>POST /media-file/upload</code><br/><code>GET /workflow/meetings/:id/content</code><br/><code>POST /workflow/meetings/:id/retry</code><br/>DB: <code>files</code>, <code>processing_jobs (idempotencyKey, retryCount)</code></td>
              </tr>
              <tr>
                <td><strong>Hoàng Nguyễn Trà My</strong><br/><code>B23DCCC116</code> (34%)</td>
                <td><strong>Luồng 2:</strong> Gắn tên người nói, chỉnh sửa phiên bản, gửi duyệt &amp; phê duyệt biên bản (+ Thiết kế dữ liệu)</td>
                <td><code>BR-10, BR-11</code> • <code>FR-13 → FR-18</code> • <code>UC-23, UC-20</code> • <code>BPMN-05</code><br/>Thông báo: <code>MSG-10, MSG-11</code></td>
                <td><code>POST /workflow/meetings/:id/speakers</code><br/><code>PUT /workflow/meetings/:id/minutes</code><br/><code>POST .../minutes/submit | approve | reject | new-draft</code><br/>DB: <code>meeting_minutes</code>, <code>minutes_versions (draft / pending_approval / approved)</code></td>
              </tr>
              <tr>
                <td><strong>Nguyễn Trường Giang</strong><br/><code>B23DCCC054</code> (33%)</td>
                <td><strong>Luồng 3:</strong> Duyệt Task, hỏi làm rõ, Kanban 4 cột &amp; đồng bộ Trello/Telegram (+ Thiết kế API)</td>
                <td><code>BR-12..14, BR-18</code> • <code>FR-19 → FR-25</code> • <code>UC-21, UC-11, UC-12</code> • <code>BPMN-06, BPMN-07</code><br/>Thông báo: <code>MSG-12, 13, 14, 15</code></td>
                <td><code>PUT /workflow/review-items/:id</code><br/><code>POST .../review-items/:id/approve | reject | clarify</code><br/><code>POST /workflow/clarifications/:id/answer</code><br/><code>PUT /workflow/tasks/:id</code><br/>DB: <code>review_items</code>, <code>action_items (unique reviewItemId)</code>, <code>external_task_links</code></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="grid-2">
          <div class="mini-card">
            <h4>🔐 Ma trận Phân quyền RBAC (Bảng 2.2)</h4>
            <ul>
              <li><strong>Tải tệp ghi âm, tạo cuộc họp:</strong> Admin ✓ | PM ✓ | Thành viên ✓ | Người xem ✗</li>
              <li><strong>Gắn người nói, sửa biên bản nháp:</strong> Admin ✓ | PM ✓ | Thành viên (<em>Chỉ bản ghi mình tạo</em>) | Người xem ✗</li>
              <li><strong>Phê duyệt / trả về biên bản &amp; đề xuất Task:</strong> Admin ✓ | PM ✓ | Thành viên (<em>Chỉ khi được gán quyền duyệt</em>)</li>
              <li><strong>Kéo thả đổi trạng thái Kanban:</strong> Admin ✓ | PM ✓ | Thành viên (<em>Chỉ việc của mình</em>)</li>
              <li><strong>Đổi người thực hiện, hạn chót, ưu tiên:</strong> Chỉ Admin ✓ &amp; PM ✓ (Thành viên ✗)</li>
            </ul>
          </div>
          <div class="mini-card">
            <h4>⚡ Các quy tắc nghiệp vụ "Bẫy" bắt buộc nhớ khi viết Test Case</h4>
            <ul>
              <li><strong>Luồng 1:</strong> Chỉ nhận <code>MP3, WAV, M4A, WEBM, MP4</code>; lỗi báo <code>MSG-20</code>. Tải lại tệp (Retry) <strong>không được sinh trùng đề xuất công việc</strong>.</li>
              <li><strong>Luồng 2:</strong> Chỉ sửa được ở <code>Bản nháp</code> (lưu <code>v1, v2...</code>); <code>Chờ duyệt</code> &amp; <code>Đã duyệt</code> khoá sửa. Từ chối bắt buộc nhập lý do (<code>MSG-11</code>). Chỉ <code>Đã duyệt</code> mới xuất được PDF (<code>MSG-10</code>). Đổi tên người nói sau khi Task đã duyệt → giữ người làm, gắn nhãn <strong>"Cần rà soát"</strong>.</li>
              <li><strong>Luồng 3:</strong> Duyệt thiếu người thực hiện chặn bằng <code>MSG-13</code>. Bấm Duyệt nhiều lần chỉ tạo tối đa 1 Task. Kéo sang <code>Bị chặn</code> bắt buộc nhập lý do (<code>MSG-14</code>). Lỗi mạng kéo thả tự hoàn tác về cột cũ. Trello đồng bộ ~15s (sửa sau cùng được giữ).</li>
            </ul>
          </div>
        </div>
      </article>
    `,
    exams: [
      {
        id: "mm-de-1",
        tabLabel: "Đề mẫu MM-01 (Luồng 1: Tải tệp & AI)",
        title: "ĐỀ THI MẪU SỐ 1 — DỰ ÁN MEETINGMIND (LUỒNG 1: TẢI TỆP GHI ÂM & SINH BIÊN BẢN NHÁP)",
        owner: "Phù hợp trọng tâm: Trần Đức Định (B23DCCC038) & Cả nhóm ôn liên thông đầu vào chuỗi xử lý",
        refs: "Tham chiếu: BR-07 • FR-12 • UC-09 • BPMN-11 • API /media-file/upload & /retry",
        part1Q: `
          <p><strong>Câu 1 (Tiểu luận cá nhân áp vào dự án — 3.0 điểm):</strong></p>
          <ol>
            <li>Dựa trên mô hình chất lượng McCall (Chương 1) và đặc thù kiến trúc bất đồng bộ <code>Next.js → api-gateway → core-service → RabbitMQ → ai-worker / MinIO</code> của Luồng 1, hãy xác định và phân tích <strong>4 tiêu chí chất lượng quan trọng nhất</strong> đối với chức năng Tải tệp ghi âm và xử lý AI (<code>FR-12</code>).</li>
            <li>Áp dụng danh mục <strong>Rà soát phân tích yêu cầu (Chương 3)</strong> lên đặc tả <code>FR-12</code> và <code>UC-09</code> trong tài liệu dự án, hãy chỉ ra ít nhất <strong>3 điểm đặc tả còn mơ hồ / thiếu sót tiềm ẩn lỗi</strong> và đề xuất cách chuẩn hóa trước khi lập trình.</li>
            <li>Giải thích vì sao kiểm thử đơn vị (Unit Test) riêng lẻ trên <code>core-service</code> và <code>ai-worker</code> không thể phát hiện hết lỗi của Luồng 1? Xác định cấp độ kiểm thử và bộ công cụ QA (Chương 4 &amp; Chương 7) phù hợp để khắc phục.</li>
          </ol>
        `,
        part1A: `
          <p><strong>1. Bốn tiêu chí chất lượng McCall sống còn của Luồng 1 (<code>FR-12</code>):</strong></p>
          <ul>
            <li><strong>Tính chính xác (Correctness):</strong> Hệ thống phải kiểm tra chính xác tập định dạng cho phép (<code>MP3, WAV, M4A, WEBM, MP4</code>), gắn tệp đúng <code>meetingId</code> và trả đủ 3 đầu ra song song (Transcript, Biên bản nháp, Đề xuất Task) làm đầu vào chuẩn cho Luồng 2 và Luồng 3.</li>
            <li><strong>Độ tin cậy &amp; Khả năng chịu lỗi (Reliability / Idempotency):</strong> Tác vụ AI chạy bất đồng bộ qua RabbitMQ rất dễ gặp lỗi mạng hoặc timeout worker. Khi người dùng bấm <em>"Tải lại tệp"</em> (<code>POST /workflow/meetings/:id/retry</code>), cơ chế <code>idempotencyKey</code> trong bảng <code>processing_jobs</code> phải đảm bảo tuyệt đối không sinh trùng đề xuất công việc.</li>
            <li><strong>Tính toàn vẹn &amp; Bảo mật (Integrity):</strong> Chỉ người dùng có token hợp lệ thuộc vai trò <code>Thành viên / PM / Admin</code> trong đúng dự án mới được tải tệp lên MinIO; chặn hoàn toàn vai trò <code>Người xem</code> và ngăn tệp độc hại giả mạo phần mở rộng (VD: <code>malware.exe</code> đổi tên thành <code>hop.mp3</code>).</li>
            <li><strong>Tính hiệu quả (Efficiency):</strong> Tệp ghi âm/video MP4 dung lượng lớn không được làm treo luồng chính của <code>core-service</code> nhờ tách lưu trữ đối tượng sang MinIO và đẩy sự kiện chỉ chứa tham chiếu (<code>fileId, objectKey</code>) qua RabbitMQ.</li>
          </ul>
          <p><strong>2. Kết quả Rà soát đặc tả <code>FR-12 / UC-09</code> — 4 điểm mơ hồ cần chuẩn hóa:</strong></p>
          <ul>
            <li><em>Điểm thiếu 1 (Chưa định lượng biên cấu hình):</em> Tài liệu ghi <em>"dung lượng/thời lượng theo cấu hình tối đa"</em> nhưng chưa ghi con số cụ thể trong Bảng 2.3 (VD: tối đa 120 phút và 200MB) → Tester không có mốc số cứng để viết BVA nếu không chốt cấu hình chuẩn.</li>
            <li><em>Điểm thiếu 2 (Gộp chung thông báo lỗi):</em> <code>MSG-20</code> gộp chung cả lỗi định dạng lẫn lỗi vượt thời lượng, nhưng chưa đề cập thông báo khi vượt <strong>dung lượng MB</strong> hoặc tệp <strong>0 byte / hỏng codec âm thanh</strong> không đọc được thời lượng.</li>
            <li><em>Điểm thiếu 3 (Giới hạn số lần Retry):</em> Bảng <code>processing_jobs</code> có cột <code>retryCount</code>, nhưng <code>FR-12</code> chưa quy định tối đa được bấm "Tải lại tệp" bao nhiêu lần trước khi khóa để tránh spam hàng đợi AI.</li>
            <li><em>Điểm thiếu 4 (Ràng buộc thời gian khi "+ Tạo cuộc họp mới"):</em> Luồng thay thế <code>A1</code> của <code>UC-09</code> yêu cầu nhập <code>Dự án &amp; Ngày giờ họp</code> nhưng chưa quy định có cho phép chọn ngày giờ họp trong tương lai khi tải tệp ghi âm có sẵn hay không.</li>
          </ul>
          <p><strong>3. Vì sao Unit Test không đủ &amp; Đề xuất Cấp độ + Công cụ QA:</strong></p>
          <ul>
            <li>Trong Unit Test, <code>core-service</code> dùng Stub/Mock để giả lập MinIO và RabbitMQ nên không thể phát hiện các lỗi giao tiếp thực tế như: sai cấu trúc JSON payload sự kiện <code>transcription.requested</code>, lệch quyền bucket MinIO, hoặc lỗi thứ tự trạng thái bất đồng bộ giữa <code>ai-worker</code> và DB.</li>
            <li><strong>Cấp độ kiểm thử bắt buộc:</strong> <strong>Kiểm thử tích hợp (Integration Testing)</strong> giữa API Gateway – Core – MinIO – RabbitMQ – AI Worker và <strong>Kiểm thử hệ thống (System Testing)</strong> đầu-cuối.</li>
            <li><strong>Bộ công cụ QA:</strong> <strong>Jest + SonarQube</strong> (Unit &amp; Static Analysis), <strong>Postman</strong> (kiểm thử API multipart upload &amp; retry), <strong>JMeter</strong> (kiểm thử tải nhiều tệp upload đồng thời), <strong>OWASP ZAP</strong> (kiểm thử bypass định dạng tệp &amp; phân quyền token).</li>
          </ul>
        `,
        part2Q: `
          <p><strong>Câu 2 (Thực hành Thiết kế &amp; Thực hiện Kiểm thử trên Use Case <code>UC-09</code> — 4.0 điểm):</strong></p>
          <p>Giả sử hệ thống cấu hình thời lượng tệp ghi âm hợp lệ từ <strong>1 phút đến tối đa 120 phút</strong> (dung lượng ≤ 200MB). Hãy:</p>
          <ol>
            <li>Áp dụng kỹ thuật <strong>Phân lớp tương đương (EP)</strong> và <strong>Phân tích giá trị biên (BVA)</strong> để xác định các lớp dữ liệu và mốc biên cho trường <em>Tệp ghi âm</em> (định dạng &amp; thời lượng).</li>
            <li>Áp dụng kỹ thuật <strong>Bảng quyết định</strong> cho tổ hợp điều kiện tại Modal <em>"Tải tệp ghi âm"</em> (Quyền người dùng × Định dạng/Thời lượng tệp × Chọn cuộc họp có sẵn / Tạo cuộc họp mới).</li>
            <li>Thiết kế bảng tối thiểu <strong>10 Test Case chuẩn</strong> (có truy vết, tiền điều kiện, các bước, dữ liệu test cụ thể, kết quả mong đợi kèm mã <code>MSG-20</code> và kiểm thử tính năng Retry không sinh trùng Task), mô phỏng kết quả chạy thực tế và viết <strong>1 Bug Report mẫu</strong>.</li>
          </ol>
        `,
        part2A: `
          <p><strong>1. Phân lớp tương đương (EP) &amp; Giá trị biên (BVA) cho Tệp ghi âm:</strong></p>
          <ul>
            <li><strong>Định dạng tệp (Tập giá trị rời rạc):</strong> 5 lớp hợp lệ <code>{MP3}</code>, <code>{WAV}</code>, <code>{M4A}</code>, <code>{WEBM}</code>, <code>{MP4}</code>; 2 lớp không hợp lệ: Định dạng khác (<code>.PDF, .DOCX, .AVI</code>) và Tệp độc hại đổi đuôi (<code>virus.exe</code> đổi thành <code>audio.mp3</code> - sai MIME magic bytes).</li>
            <li><strong>Thời lượng tệp <code>t</code> (phút) — Miền <code>[1..120]</code>:</strong>
              <ul>
                <li>Lớp hợp lệ: <code>1 ≤ t ≤ 120</code>; Lớp không hợp lệ: <code>t ≤ 0</code> (tệp rỗng 0s) và <code>t &gt; 120</code>.</li>
                <li>7 mốc biên Robustness BVA (tính theo phút/giây sát biên): <code>0s (Min-)</code>, <code>1p00s (Min)</code>, <code>1p01s (Min+)</code>, <code>60p00s (Nom)</code>, <code>119p59s (Max-)</code>, <code>120p00s (Max)</code>, <code>120p01s (Max+)</code>.</li>
              </ul>
            </li>
          </ul>

          <p><strong>2. Bảng quyết định rút gọn cho thao tác Tải tệp (<code>UC-09</code>):</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Điều kiện / Hành động</th><th>R1</th><th>R2</th><th>R3</th><th>R4</th><th>R5</th><th>R6</th></tr>
              </thead>
              <tbody>
                <tr><td>C1: Vai trò có quyền tạo/upload (TV/PM/Admin)?</td><td>Y</td><td>Y</td><td>Y</td><td>Y</td><td>Y</td><td>N (Người xem)</td></tr>
                <tr><td>C2: Định dạng thuộc {MP3,WAV,M4A,WEBM,MP4}?</td><td>Y</td><td>Y</td><td>Y</td><td>N</td><td>Y</td><td>-</td></tr>
                <tr><td>C3: Thời lượng thuộc [1..120] phút?</td><td>Y</td><td>Y</td><td>Y</td><td>-</td><td>N (&gt;120p)</td><td>-</td></tr>
                <tr><td>C4: Kiểu gắn cuộc họp (Có sẵn / Tạo mới đủ TT / Tạo mới thiếu TT)</td><td>Có sẵn</td><td>Mới (Đủ)</td><td>Mới (Thiếu)</td><td>Có sẵn</td><td>Có sẵn</td><td>-</td></tr>
                <tr><td><strong>Hành động mong đợi</strong></td><td><strong>Upload &amp; Xử lý AI</strong></td><td><strong>Tạo họp + Upload &amp; AI</strong></td><td><strong>Chặn, báo thiếu Dự án/Giờ</strong></td><td><strong>Chặn, hiện MSG-20</strong></td><td><strong>Chặn, hiện MSG-20</strong></td><td><strong>Ẩn nút / HTTP 403</strong></td></tr>
              </tbody>
            </table>
          </div>

          <p><strong>3. Bảng 10 Test Case chi tiết &amp; Kết quả thực thi trên <code>UC-09 (FR-12)</code>:</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Mã TC</th>
                  <th>Kỹ thuật &amp; Truy vết</th>
                  <th>Tiền điều kiện &amp; Các bước thực hiện</th>
                  <th>Dữ liệu kiểm thử (Input)</th>
                  <th>Kết quả mong đợi (Expected)</th>
                  <th>Thực thi</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>TC_MM1_01</code></td>
                  <td>EP + Luồng chính<br/><code>UC-09 B1-B3</code></td>
                  <td>Đăng nhập Thành viên; Cuộc họp <code>MT-01</code> đã có.<br/>1. Nhấn "Tải tệp" → 2. Chọn tệp &amp; <code>MT-01</code> → 3. Nhấn "Tải lên".</td>
                  <td>File: <code>sprint_review.mp3</code> (45 phút, 42MB), Họp: <code>MT-01</code></td>
                  <td>Lưu MinIO, hiện tiến trình, sinh đủ Transcript, Biên bản nháp &amp; Đề xuất Task tại Chi tiết cuộc họp.</td>
                  <td><span class="tc-status tc-pass">PASS</span></td>
                </tr>
                <tr>
                  <td><code>TC_MM1_02</code></td>
                  <td>BVA Biên trên <code>Max</code><br/><code>FR-12 / BR-07</code></td>
                  <td>Đăng nhập Thư ký; mở Modal "Tải tệp ghi âm" và tải tệp đúng biên trên.</td>
                  <td>File: <code>hop_dai.mp4</code> (Đúng <code>120p00s</code>, 185MB), Họp: <code>MT-01</code></td>
                  <td>Hệ thống chấp nhận tệp hợp lệ, xử lý thành công đủ 3 đầu ra.</td>
                  <td><span class="tc-status tc-pass">PASS</span></td>
                </tr>
                <tr>
                  <td><code>TC_MM1_03</code></td>
                  <td>BVA Vượt biên <code>Max+</code><br/><code>UC-09 E1</code></td>
                  <td>Đăng nhập Thư ký; chọn tệp vượt biên 1 giây và nhấn "Tải lên".</td>
                  <td>File: <code>qua_gio.wav</code> (<code>120p01s</code>), Họp: <code>MT-01</code></td>
                  <td>Giữ nguyên Modal, không lưu MinIO, hiển thị đúng <code>MSG-20</code>: "Định dạng tệp không được hỗ trợ hoặc vượt quá thời lượng tối đa cho phép."</td>
                  <td><span class="tc-status tc-pass">PASS</span></td>
                </tr>
                <tr>
                  <td><code>TC_MM1_04</code></td>
                  <td>BVA Dưới biên <code>Min-</code><br/><code>UC-09 E1</code></td>
                  <td>Chọn tệp âm thanh rỗng 0 giây (0 KB) và nhấn "Tải lên".</td>
                  <td>File: <code>empty.m4a</code> (<code>0p00s</code>, 0KB), Họp: <code>MT-01</code></td>
                  <td>Chặn tải lên, giữ Modal và hiển thị thông báo tệp rỗng / không hợp lệ (<code>MSG-20</code>).</td>
                  <td><span class="tc-status tc-pass">PASS</span></td>
                </tr>
                <tr>
                  <td><code>TC_MM1_05</code></td>
                  <td>EP Sai định dạng<br/><code>UC-09 E1</code></td>
                  <td>Kéo thả tệp tài liệu không thuộc 5 định dạng âm thanh/video.</td>
                  <td>File: <code>bien_ban.pdf</code> (2MB), Họp: <code>MT-01</code></td>
                  <td>Chặn ngay tại bước kiểm tra, giữ Modal và hiển thị <code>MSG-20</code>.</td>
                  <td><span class="tc-status tc-pass">PASS</span></td>
                </tr>
                <tr>
                  <td><code>TC_MM1_06</code></td>
                  <td>Security MIME Spoof<br/><code>FR-12 / NFR</code></td>
                  <td>Đổi tên tệp thực thi <code>script.exe</code> thành <code>cuoc_hop.mp3</code> rồi gọi <code>POST /media-file/upload</code>.</td>
                  <td>File: <code>cuoc_hop.mp3</code> (header <code>MZ</code> thực thi), Họp: <code>MT-01</code></td>
                  <td>Backend kiểm tra magic bytes phát hiện giả mạo MIME, trả HTTP 400 kèm <code>MSG-20</code>.</td>
                  <td><span class="tc-status tc-fail">FAIL (Bug)</span></td>
                </tr>
                <tr>
                  <td><code>TC_MM1_07</code></td>
                  <td>Decision Table Luồng <code>A1</code><br/><code>UC-09 A1</code></td>
                  <td>Tại bước 2 chọn "+ Tạo cuộc họp mới", nhập đủ Dự án &amp; Ngày giờ họp rồi nhấn "Tải lên".</td>
                  <td>File: <code>daily.webm</code> (15p), Dự án: <code>MeetingMind</code>, Giờ: <code>17/12/2026 09:00</code></td>
                  <td>Tạo mới cuộc họp thành công, tự gắn tệp và chuyển sang trang Chi tiết cuộc họp mới.</td>
                  <td><span class="tc-status tc-pass">PASS</span></td>
                </tr>
                <tr>
                  <td><code>TC_MM1_08</code></td>
                  <td>Negative Luồng <code>A1</code><br/><code>Bảng 2.3</code></td>
                  <td>Chọn "+ Tạo cuộc họp mới" nhưng bỏ trống trường <code>Dự án</code> và <code>Ngày giờ họp</code>.</td>
                  <td>File: <code>daily.m4a</code> (10p), Dự án: <code>[Trống]</code>, Giờ: <code>[Trống]</code></td>
                  <td>Chặn submit, báo lỗi bắt buộc chọn Dự án và Ngày giờ họp.</td>
                  <td><span class="tc-status tc-pass">PASS</span></td>
                </tr>
                <tr>
                  <td><code>TC_MM1_09</code></td>
                  <td>Ngoại lệ <code>E2</code> &amp; Retry Idempotency<br/><code>BR-07</code></td>
                  <td>Giả lập <code>ai-worker</code> lỗi ở giữa chừng (đã sinh 2 đề xuất tạm) → Cuộc họp báo "Xử lý lỗi" → Nhấn nút <strong>"Tải lại tệp"</strong>.</td>
                  <td><code>POST /workflow/meetings/MT-02/retry</code> với cùng <code>idempotencyKey</code></td>
                  <td>Chạy lại thành công, sinh đúng bộ đề xuất công việc chuẩn, <strong>KHÔNG tạo bản ghi đề xuất trùng lặp</strong> trong <code>review_items</code>.</td>
                  <td><span class="tc-status tc-pass">PASS</span></td>
                </tr>
                <tr>
                  <td><code>TC_MM1_10</code></td>
                  <td>Phân quyền RBAC<br/><code>Bảng 2.2</code></td>
                  <td>Đăng nhập tài khoản vai trò <strong>Người xem (Viewer)</strong>; kiểm tra UI và gọi trực tiếp API upload bằng Postman.</td>
                  <td>Token của <code>viewer@mm.vn</code> gọi <code>POST /api/media-file/upload</code></td>
                  <td>Trên UI ẩn nút "Tải tệp"; gọi API trực tiếp bị <code>api-gateway / core-service</code> chặn trả về <code>403 Forbidden</code>.</td>
                  <td><span class="tc-status tc-pass">PASS</span></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="callout rose">
            <div class="callout-title">🐞 Phiếu Báo cáo Lỗi (Bug Report) ghi nhận từ ca thực thi <code>TC_MM1_06</code></div>
            <ul>
              <li><strong>Mã lỗi:</strong> <code>BUG-MM-01</code> | <strong>Mức độ nghiêm trọng (Severity):</strong> High (Bảo mật &amp; Ổn định Worker)</li>
              <li><strong>Tiêu đề:</strong> API <code>POST /media-file/upload</code> chỉ kiểm tra đuôi tên tệp (<code>.mp3</code>) mà không kiểm tra MIME magic bytes, cho phép tải tệp thực thi giả mạo lên MinIO làm treo <code>ai-worker</code>.</li>
              <li><strong>Kết quả thực tế vs Mong đợi:</strong> Upload nhận HTTP 201 và đẩy message vào RabbitMQ khiến <code>ai-worker</code> crash lặp lại; mong đợi từ chối ngay tại <code>core-service</code> với HTTP 400 và <code>MSG-20</code>.</li>
            </ul>
          </div>
        `,
        part3Q: `
          <p><strong>Câu 3 (Phân tích Tình huống Bất ngờ tại Phòng thi — 3.0 điểm):</strong></p>
          <p><strong>Tình huống giảng viên đưa ra:</strong> Để kiểm soát chi phí xử lý AI và tránh treo hàng đợi RabbitMQ, khách hàng yêu cầu thay đổi tính năng Tải tệp ghi âm (<code>FR-12 / UC-09</code>) như sau:</p>
          <ul>
            <li><strong>Thay đổi 1:</strong> Phân tầng hạn mức thời lượng tệp theo vai trò: <strong>Thành viên thường</strong> chỉ được tải tệp tối đa <strong>60 phút</strong>; chỉ <strong>PM và Admin</strong> mới được tải tệp tối đa <strong>180 phút</strong>.</li>
            <li><strong>Thay đổi 2:</strong> Khi cuộc họp ở trạng thái <em>"Xử lý lỗi"</em>, chỉ cho phép nhấn <strong>"Tải lại tệp" (Retry) tối đa 3 lần</strong> (<code>retryCount ≤ 3</code>). Nếu lần thứ 3 vẫn lỗi, hệ thống khóa nút "Tải lại tệp", chuyển cuộc họp sang trạng thái mới <code>Chờ Admin hỗ trợ</code> và hiển thị thông báo <code>MSG-21: "Đã vượt quá số lần thử lại tối đa, vui lòng liên hệ Quản trị viên."</code></li>
          </ul>
          <p><strong>Yêu cầu:</strong> (a) Phân tích các phần đặc tả/thiết kế cần sửa đổi của dự án; (b) Xác định rõ những Test Case nào ở Câu 2 giữ nguyên, những Test Case nào bắt buộc phải sửa đổi (nêu rõ sửa thế nào); (c) Thiết kế bộ Test Case bổ sung mới đáp ứng đầy đủ tình huống trên.</p>
        `,
        part3A: `
          <p><strong>a) Phân tích tác động thay đổi lên Yêu cầu &amp; Thiết kế (Impact Analysis):</strong></p>
          <ul>
            <li><strong>Quy tắc nghiệp vụ (<code>BR-07</code>) &amp; <code>FR-12</code>:</strong> Thay hằng số thời lượng đơn lẻ bằng hàm phụ thuộc vai trò <code>maxDuration(role) = (role in ['PM','ADMIN']) ? 180 : 60</code>; bổ sung quy tắc khóa retry khi <code>retryCount == 3</code> và thêm mã thông báo <code>MSG-21</code> vào Bảng 2.3.</li>
            <li><strong>Use Case <code>UC-09</code>:</strong> Cập nhật Bước 2 (kiểm tra thời lượng theo vai trò người đăng nhập) và mở rộng Luồng ngoại lệ <code>E2</code> thành <code>E2a</code> (<code>retryCount &lt; 3</code>: cho phép bấm Tải lại tệp) và <code>E2b</code> (<code>retryCount == 3</code> mà vẫn lỗi: khóa nút Retry, chuyển trạng thái cuộc họp sang <code>Chờ Admin hỗ trợ</code>, hiện <code>MSG-21</code>).</li>
            <li><strong>Thiết kế CSDL &amp; API:</strong> Bảng <code>meetings.status</code> bổ sung giá trị enum <code>awaiting_admin_support</code>; API <code>POST /workflow/meetings/:id/retry</code> phải kiểm tra <code>if (job.retryCount &gt;= 3) return 429/400 MSG-21</code> trước khi đẩy sự kiện vào RabbitMQ.</li>
          </ul>

          <p><strong>b) Rà soát bộ Test Case hiện có ở Câu 2 — Phân loại Giữ nguyên vs Cần sửa đổi:</strong></p>
          <ul>
            <li><strong>Giữ nguyên (Chạy hồi quy - Regression):</strong> <code>TC_MM1_01</code> (45p ≤ 60p nên Thành viên vẫn Pass), <code>TC_MM1_04</code> (0s), <code>TC_MM1_05</code> (sai định dạng PDF), <code>TC_MM1_06</code> (MIME spoof), <code>TC_MM1_07</code>, <code>TC_MM1_08</code>, <code>TC_MM1_10</code>.</li>
            <li><strong>BẮT BUỘC SỬA ĐỔI 3 Test Case (<code>TC_MM1_02</code>, <code>TC_MM1_03</code>, <code>TC_MM1_09</code>):</strong>
              <ul>
                <li><span class="tc-status tc-mod">SỬA TC_MM1_02</span>: Trước đây Thư ký (Thành viên) tải tệp <code>120p00s</code> được kỳ vọng <em>PASS</em> → Nay với vai trò Thành viên (giới hạn 60p), tệp <code>120p00s</code> phải đổi kết quả kỳ vọng thành <strong>CHẶN &amp; HIỆN MSG-20</strong> (hoặc đổi biên Thành viên thành <code>60p00s → PASS</code>).</li>
                <li><span class="tc-status tc-mod">SỬA TC_MM1_03</span>: Biên vượt hạn mức <code>Max+</code> của Thành viên phải đổi Input từ <code>120p01s</code> xuống <strong><code>60p01s</code> → Hiện <code>MSG-20</code></strong>.</li>
                <li><span class="tc-status tc-mod">SỬA TC_MM1_09</span>: Phải ghi rõ tiền điều kiện <strong><code>retryCount = 0</code> (nhỏ hơn 3)</strong> trước khi nhấn Retry, và kiểm tra hậu điều kiện <code>retryCount</code> tăng lên <code>1</code>.</li>
              </ul>
            </li>
          </ul>

          <p><strong>c) Bảng 6 Test Case Bổ sung mới cho Tình huống thay đổi:</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Mã TC mới</th><th>Kỹ thuật</th><th>Vai trò &amp; Dữ liệu Input</th><th>Kết quả mong đợi (Expected Output)</th></tr>
              </thead>
              <tbody>
                <tr><td><code>TC_MM1_NEW01</code> <span class="tc-status tc-new">MỚI</span></td><td>BVA + RBAC (PM trong vùng 61..180p)</td><td>Vai trò: <strong>PM</strong> | File: <code>hop_quy.mp3</code> (<code>120p00s</code>)</td><td>Upload &amp; xử lý thành công (vì PM được tối đa 180p, khác với Thành viên bị chặn).</td></tr>
                <tr><td><code>TC_MM1_NEW02</code> <span class="tc-status tc-new">MỚI</span></td><td>BVA Biên trên <code>Max</code> của PM/Admin</td><td>Vai trò: <strong>Admin</strong> | File: <code>tong_ket.mp4</code> (<code>180p00s</code>)</td><td>Chấp nhận tệp ở đúng biên 180 phút, sinh đủ Transcript, Biên bản nháp, Đề xuất Task.</td></tr>
                <tr><td><code>TC_MM1_NEW03</code> <span class="tc-status tc-new">MỚI</span></td><td>BVA Vượt biên <code>Max+</code> của PM/Admin</td><td>Vai trò: <strong>PM</strong> | File: <code>qua_180p.mp4</code> (<code>180p01s</code>)</td><td>Từ chối ngay cả với PM, giữ Modal và hiển thị <code>MSG-20</code>.</td></tr>
                <tr><td><code>TC_MM1_NEW04</code> <span class="tc-status tc-new">MỚI</span></td><td>BVA Biên <code>retryCount = 3</code> thành công</td><td>Họp đang lỗi (<code>retryCount = 2</code>) → Nhấn "Tải lại tệp" lần thứ 3 (worker chạy ổn).</td><td>Cho phép chạy lần 3, <code>retryCount = 3</code>, xử lý thành công, không sinh trùng Task.</td></tr>
                <tr><td><code>TC_MM1_NEW05</code> <span class="tc-status tc-new">MỚI</span></td><td>State Transition + Biên <code>retryCount = 3</code> thất bại</td><td>Họp đang lỗi (<code>retryCount = 2</code>) → Nhấn "Tải lại tệp" lần 3 nhưng AI tiếp tục lỗi.</td><td>Cuộc họp chuyển trạng thái <code>Chờ Admin hỗ trợ</code>, nút "Tải lại tệp" bị vô hiệu hóa (disabled), hiện <code>MSG-21</code>.</td></tr>
                <tr><td><code>TC_MM1_NEW06</code> <span class="tc-status tc-new">MỚI</span></td><td>API Bypass Security (Lần thứ 4)</td><td>Họp đang ở <code>retryCount = 3</code> → Gọi thẳng API <code>POST /workflow/meetings/:id/retry</code> qua Postman.</td><td>Backend từ chối với HTTP 400/429 kèm <code>MSG-21</code>, không đẩy job mới vào RabbitMQ.</td></tr>
              </tbody>
            </table>
          </div>
        `
      },
      {
        id: "mm-de-2",
        tabLabel: "Đề mẫu MM-02 (Luồng 2: Biên bản & Phê duyệt)",
        title: "ĐỀ THI MẪU SỐ 2 — DỰ ÁN MEETINGMIND (LUỒNG 2: CHỈNH SỬA, GỬI DUYỆT & PHÊ DUYỆT BIÊN BẢN)",
        owner: "Phù hợp trọng tâm: Hoàng Nguyễn Trà My (B23DCCC116 — Phụ trách Luồng 2 & Thiết kế dữ liệu)",
        refs: "Tham chiếu: BR-10, BR-11 • FR-13 → FR-18 • UC-23, UC-20 • BPMN-05 • Bảng minutes_versions",
        part1Q: `
          <p><strong>Câu 1 (Tiểu luận cá nhân áp vào dự án — 3.0 điểm):</strong></p>
          <ol>
            <li>Phân biệt hai hoạt động <strong>Xác minh (Verification)</strong> và <strong>Thẩm định (Validation)</strong> (Chương 1), từ đó chỉ ra cụ thể hoạt động nào là Verification, hoạt động nào là Validation khi kiểm soát chất lượng cho <strong>Luồng 2 – Chỉnh sửa và Phê duyệt biên bản cuộc họp</strong>.</li>
            <li>Thực hiện <strong>Rà soát thiết kế &amp; đặc tả (Chương 3)</strong> đối với nhóm yêu cầu <code>FR-13 → FR-18</code>, các Use Case <code>UC-23, UC-20</code> và bảng dữ liệu <code>meeting_minutes / minutes_versions</code>. Hãy chỉ ra <strong>3 rủi ro chất lượng / điểm thiếu đặc tả</strong> (về tương tranh, bảo mật chia sẻ PDF, hoặc liên kết với Luồng 3) và đề xuất biện pháp SQA khắc phục.</li>
            <li>Vì sao đối với Luồng 2, sự kết hợp giữa kỹ thuật <strong>Chuyển dịch trạng thái (State Transition)</strong> và <strong>Bảng quyết định (Decision Table)</strong> là lựa chọn tối ưu nhất?</li>
          </ol>
        `,
        part1A: `
          <p><strong>1. Phân biệt Verification vs Validation áp dụng trực tiếp vào Luồng 2 MeetingMind:</strong></p>
          <ul>
            <li><strong>Verification (Xác minh — "Xây dựng đúng theo đặc tả công đoạn trước"):</strong>
              <ul>
                <li>Rà soát (Inspection/Walkthrough) để đối chiếu xem sơ đồ <code>BPMN-05</code>, bảng <code>minutes_versions (draft, pending_approval, approved)</code> và API <code>PUT /minutes</code>, <code>POST /minutes/approve|reject</code> có khớp 100% với quy tắc <code>BR-10, BR-11</code> hay không.</li>
                <li>Kiểm thử kỹ thuật xác nhận biên bản ở trạng thái <code>Chờ duyệt</code> và <code>Đã duyệt</code> bị khóa sửa ở cả UI lẫn API, và mỗi lần lưu tạo đúng phiên bản <code>v1, v2...</code>.</li>
              </ul>
            </li>
            <li><strong>Validation (Thẩm định — "Xây dựng đúng sản phẩm giải quyết nhu cầu thực của người dùng"):</strong>
              <ul>
                <li>Tổ chức UAT cùng Thư ký và Quản lý dự án (PM) trên cuộc họp thật: kiểm chứng việc bấm vào câu thoại phát đúng mốc giây âm thanh giúp Thư ký đối chiếu nhanh, mẫu file PDF xuất ra (<code>FR-18</code>) đúng chuẩn hành chính của dự án và nhãn <em>"Cần rà soát"</em> thực sự giúp PM tránh giao nhầm việc.</li>
              </ul>
            </li>
          </ul>

          <p><strong>2. Ba rủi ro chất lượng / điểm thiếu đặc tả phát hiện khi Rà soát Luồng 2:</strong></p>
          <ul>
            <li><em>Rủi ro 1 – Tương tranh chỉnh sửa / phê duyệt đồng thời (Race Condition):</em> Nếu Admin và Thư ký cùng mở chỉnh sửa một biên bản <code>Bản nháp</code> cùng lúc rồi bấm Lưu, hoặc Thư ký bấm <em>"Mở bản nháp mới"</em> đúng khoảnh khắc người khác đang tải PDF, đặc tả chưa nêu cơ chế khóa lạc quan (Optimistic Locking qua <code>currentVersionId</code>) để chống ghi đè mất dữ liệu.</li>
            <li><em>Rủi ro 2 – Ràng buộc nội dung "Lý do không duyệt":</em> Bảng 2.4 ghi <em>"Lý do không duyệt: bắt buộc khi từ chối"</em> nhưng chưa chặn chuỗi toàn khoảng trắng (<code>"   "</code>) hoặc giới hạn độ dài tối đa, dễ gây lỗi hiển thị thông báo hoặc thiếu thông tin cho Thư ký sửa.</li>
            <li><em>Rủi ro 3 – Bảo mật liên kết chia sẻ PDF (<code>FR-18</code>):</em> Đặc tả ghi <em>"chia sẻ theo phạm vi quyền xem"</em> nhưng chưa quy định thời hạn hết hạn của link chia sẻ (presigned URL) hoặc thu hồi quyền truy cập PDF khi một thành viên rời khỏi dự án.</li>
          </ul>

          <p><strong>3. Lý do State Transition + Decision Table là bộ đôi kỹ thuật tối ưu cho Luồng 2:</strong></p>
          <ul>
            <li>Đối tượng Biên bản có vòng đời tuần tự chặt chẽ và có vòng lặp trả về/mở lại (<code>Bản nháp → Chờ duyệt → Đã duyệt → Mở bản nháp mới</code>, hoặc <code>Chờ duyệt → Không duyệt → Bản nháp</code>), trong đó quyền sửa và quyền Xuất PDF phụ thuộc hoàn toàn vào trạng thái hiện tại → <strong>Chuyển dịch trạng thái</strong> giúp phủ sạch mọi cung hợp lệ và bắt gọn các thao tác nhảy cóc bất hợp lệ.</li>
            <li>Mỗi thao tác trên biên bản lại phụ thuộc tổ hợp nhiều điều kiện (Vai trò RBAC × Có phải chủ bản ghi không × Trạng thái biên bản × Đã có Task duyệt từ câu thoại đó chưa) → <strong>Bảng quyết định</strong> loại bỏ bỏ sót tổ hợp phân quyền.</li>
          </ul>
        `,
        part2Q: `
          <p><strong>Câu 2 (Thực hành Thiết kế &amp; Thực hiện Kiểm thử trên <code>UC-23</code> &amp; <code>UC-20</code> — 4.0 điểm):</strong></p>
          <ol>
            <li>Vẽ/lập bảng <strong>Chuyển dịch trạng thái</strong> của Biên bản cuộc họp (<code>FR-15 → FR-18</code>), xác định các đường chạy đạt <strong>Phủ cấp 2</strong> và liệt kê các cung chuyển trạng thái bất hợp lệ cần kiểm thử âm tính (Negative Test).</li>
            <li>Viết mã giả cho hàm xử lý API <code>rejectMinutes(userRole, status, reason)</code>, tính <strong>Độ phức tạp chu trình <code>V(G)</code></strong> và liệt kê các đường thi hành độc lập (Chương 6).</li>
            <li>Thiết kế bảng <strong>11 Test Case thực hành chi tiết</strong> cho toàn bộ Luồng 2 (bao gồm nghe mốc giây, gắn người nói &amp; trường hợp <code>E1</code> gắn nhãn <em>"Cần rà soát"</em>, lưu phiên bản <code>v1→v2</code>, gửi duyệt không cần sửa <code>A1</code>, duyệt hiện <code>MSG-10</code> &amp; xuất PDF, từ chối thiếu/đủ lý do hiện <code>MSG-11</code>, mở bản nháp mới <code>A2</code> và phân quyền Thành viên khác).</li>
          </ol>
        `,
        part2A: `
          <p><strong>1. Bảng Chuyển dịch trạng thái Biên bản &amp; Đường chạy Phủ cấp 2:</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Trạng thái hiện tại</th><th>Sự kiện / Thao tác</th><th>Điều kiện (Guard)</th><th>Hành động hệ thống</th><th>Trạng thái kế tiếp</th></tr>
              </thead>
              <tbody>
                <tr><td><code>S1: Bản nháp (draft)</code></td><td>Lưu chỉnh sửa</td><td>Thư ký sở hữu / PM / Admin</td><td>Tạo phiên bản mới <code>v(k+1)</code></td><td><code>S1: Bản nháp</code></td></tr>
                <tr><td><code>S1: Bản nháp (draft)</code></td><td>Nhấn "Gửi duyệt"</td><td>Nội dung theo mẫu hợp lệ</td><td>Khoá sửa, thông báo Người duyệt</td><td><code>S2: Chờ duyệt</code></td></tr>
                <tr><td><code>S2: Chờ duyệt</code></td><td>Nhấn "Duyệt biên bản"</td><td>Vai trò PM / Admin</td><td>Ghi Nhật ký, hiện <code>MSG-10</code>, bật Xuất PDF</td><td><code>S3: Đã duyệt</code></td></tr>
                <tr><td><code>S2: Chờ duyệt</code></td><td>Nhấn "Không duyệt"</td><td>PM / Admin + Có nhập lý do</td><td>Hiện <code>MSG-11</code>, gửi lý do báo Thư ký</td><td><code>S1: Bản nháp</code></td></tr>
                <tr><td><code>S3: Đã duyệt</code></td><td>Nhấn "Mở bản nháp mới"</td><td>Cần cập nhật lại biên bản đã duyệt</td><td>Giữ <code>approvedVersionId</code> cũ, tạo bản nháp kế tiếp</td><td><code>S1: Bản nháp</code></td></tr>
              </tbody>
            </table>
          </div>
          <ul>
            <li><strong>Đường chạy đạt Phủ cấp 2 (phủ 100% cả 5 sự kiện chuyển):</strong> <code>S1 --(Lưu v2)--&gt; S1 --(Gửi duyệt)--&gt; S2 --(Không duyệt + Lý do)--&gt; S1 --(Gửi duyệt lại)--&gt; S2 --(Duyệt)--&gt; S3 --(Mở bản nháp mới)--&gt; S1</code>.</li>
            <li><strong>Các chuyển trạng thái bất hợp lệ (Negative Transitions) bắt buộc test:</strong> (1) Gọi <code>PUT /minutes</code> sửa khi đang ở <code>S2 (Chờ duyệt)</code> hoặc <code>S3 (Đã duyệt)</code>; (2) Gọi Xuất PDF khi đang ở <code>S1</code> hoặc <code>S2</code>; (3) Gọi <code>POST /approve</code> khi biên bản đang ở <code>S1 (Bản nháp)</code> chưa gửi duyệt.</li>
          </ul>

          <p><strong>2. Kiểm thử Hộp trắng hàm <code>rejectMinutes(userRole, status, reason)</code>:</strong></p>
<pre><code>(1) FUNCTION rejectMinutes(userRole, status, reason):
(2)   IF (userRole != 'PM' AND userRole != 'ADMIN') THEN
(3)       RETURN Error_403("Sai quyền phê duyệt")
      ENDIF
(4)   IF (status != 'pending_approval') THEN
(5)       RETURN Error_400("Biên bản không ở trạng thái Chờ duyệt")
      ENDIF
(6)   IF (trim(reason) == "") THEN
(7)       RETURN Error_400("Bắt buộc nhập lý do không duyệt")
      ENDIF
(8)   status = 'draft'; notifySecretary(reason); RETURN Success("MSG-11")</code></pre>
          <p>→ Tách điều kiện ghép <code>AND</code> ở dòng (2) thành 2 nút quyết định nhị phân (hoặc xét 3 điểm quyết định <code>IF</code> ở dòng 2, 4, 6): Với 3 quyết định đơn cấp hàm, <code>V(G) = 3 + 1 = 4</code> đường độc lập (nếu tách điều kiện con dòng 2 thì <code>V(G) = 4 + 1 = 5</code>): (Path 1: Sai quyền → 403; Path 2: Đúng quyền nhưng status = <code>draft</code> → 400; Path 3: Đúng quyền, <code>pending_approval</code>, nhưng <code>reason = "   "</code> → 400; Path 4: Đúng quyền, <code>pending_approval</code>, có lý do → Trả về <code>draft</code> + <code>MSG-11</code>).</p>

          <p><strong>3. Bảng 11 Test Case Thực hành chuẩn cho Luồng 2 (<code>FR-13 → FR-18</code>):</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Mã TC</th><th>Truy vết &amp; Kỹ thuật</th><th>Các bước &amp; Dữ liệu kiểm thử (Input)</th><th>Kết quả mong đợi (Expected Output)</th><th>Thực thi</th></tr>
              </thead>
              <tbody>
                <tr><td><code>TC_MM2_01</code></td><td><code>FR-13 / UC-23 B1</code><br/>Functional</td><td>Mở Tab Transcript họp <code>MT-01</code> → Bấm câu thoại mốc <code>02:15</code> → Gán <code>Speaker_1 = "Trần Đức Định"</code>.</td><td>Audio phát đúng mốc giây <code>02:15</code>; toàn bộ nhóm câu cùng giọng <code>Speaker_1</code> tự động cập nhật thành "Trần Đức Định".</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM2_02</code></td><td><code>BR-10 / UC-23 E1</code><br/>Liên luồng 2→3</td><td>Câu thoại #8 đã được duyệt thành Task giao cho "Giang" ở Luồng 3 → Thư ký đổi người nói câu #8 từ "Giang" sang "Định".</td><td>Tên người nói cập nhật thành "Định", <strong>người thực hiện Task vẫn giữ nguyên là "Giang"</strong> và Task được gắn nhãn <strong>"Cần rà soát"</strong>.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM2_03</code></td><td><code>FR-15 / UC-23 B2</code><br/>State <code>S1→S1</code></td><td>Biên bản đang ở <code>Bản nháp (v1)</code> → Thư ký sửa mục Kết luận → Nhấn "Lưu".</td><td>Lưu thành công phiên bản mới <code>v2</code>, giữ nguyên bản <code>v1</code> trong lịch sử <code>minutes_versions</code>.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM2_04</code></td><td><code>FR-16 / UC-23 A1</code><br/>State <code>S1→S2</code></td><td>Biên bản nháp AI sinh ra đã chuẩn → Thư ký không chỉnh sửa, nhấn ngay "Gửi duyệt".</td><td>Cho phép gửi duyệt ngay; chuyển sang <code>Chờ duyệt</code>, <strong>khoá nút Chỉnh sửa</strong>, gửi thông báo tới PM.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM2_05</code></td><td><code>BR-11</code><br/>Negative State</td><td>Biên bản đang <code>Chờ duyệt</code> → Thư ký cố gọi API <code>PUT /workflow/meetings/MT-01/minutes</code> để sửa nội dung.</td><td>Hệ thống từ chối HTTP 400/409, dữ liệu biên bản đang chờ duyệt không bị thay đổi.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM2_06</code></td><td><code>FR-17 / UC-20 B2-3</code><br/>State <code>S2→S3</code></td><td>Đăng nhập PM → Mở biên bản <code>Chờ duyệt</code> → Nhấn "Duyệt biên bản" → Nhấn "Xuất PDF".</td><td>Chuyển <code>Đã duyệt</code>, khoá sửa, ghi Nhật ký, hiển thị đúng <code>MSG-10</code>, tải về file PDF đúng mẫu biên bản dự án.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM2_07</code></td><td><code>FR-17 / UC-20 A1</code><br/>Negative Input</td><td>PM nhấn "Không duyệt" nhưng để trống ô "Lý do không duyệt" (hoặc chỉ gõ dấu cách <code>"   "</code>) trong Modal.</td><td>Chặn xác nhận từ chối, yêu cầu nhập lý do bắt buộc; biên bản vẫn giữ ở trạng thái <code>Chờ duyệt</code>.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM2_08</code></td><td><code>FR-17 / UC-20 A1</code><br/>State <code>S2→S1</code></td><td>PM nhấn "Không duyệt", nhập lý do: <code>"Thiếu mốc deadline mục 3"</code> → Xác nhận.</td><td>Hiển thị <code>MSG-11</code>, trả biên bản về <code>Bản nháp</code> (mở lại quyền sửa) và gửi thông báo kèm lý do cho Thư ký.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM2_09</code></td><td><code>FR-18</code><br/>Negative State</td><td>Biên bản đang ở <code>Bản nháp</code> (hoặc <code>Chờ duyệt</code>) → Kiểm tra nút Xuất PDF và gọi thẳng endpoint tải PDF.</td><td>Nút Xuất PDF bị ẩn/khóa; gọi API trực tiếp bị từ chối vì chỉ biên bản <code>Đã duyệt</code> mới được xuất PDF.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM2_10</code></td><td><code>UC-20 A2</code><br/>State <code>S3→S1</code></td><td>Biên bản đã ở trạng thái <code>Đã duyệt (v2)</code> → Nhấn "Mở bản nháp mới".</td><td>Tạo phiên bản nháp kế tiếp <code>v3 (draft)</code> để sửa và gửi duyệt lại; <code>approvedVersionId</code> vẫn trỏ về <code>v2</code> cho tới khi <code>v3</code> được duyệt.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM2_11</code></td><td><code>Bảng 2.2 RBAC</code><br/>Security</td><td>Đăng nhập Thành viên B (không phải người tạo bản ghi họp của Thành viên A) → Thử sửa biên bản nháp của A hoặc thử bấm Duyệt.</td><td>Bị từ chối quyền (403 Forbidden): Thành viên chỉ sửa được bản ghi của mình và không có quyền duyệt nếu không được gán.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
              </tbody>
            </table>
          </div>
        `,
        part3Q: `
          <p><strong>Câu 3 (Phân tích Tình huống Bất ngờ tại Phòng thi — 3.0 điểm):</strong></p>
          <p><strong>Tình huống giảng viên đưa ra:</strong> Khách hàng bổ sung quy định kiểm soát chặt chẽ hơn cho Luồng 2 (<code>FR-16, FR-17</code>, <code>UC-20</code>):</p>
          <ul>
            <li><strong>Thay đổi 1 (Duyệt 2 cấp với cuộc họp quan trọng):</strong> Cuộc họp có thêm thuộc tính cờ <code>isCritical (Họp quan trọng: Có / Không)</code>. Nếu là <em>Họp thường</em> thì giữ nguyên 1 cấp PM duyệt. Nhưng nếu là <strong>Họp quan trọng</strong>, biên bản phải qua <strong>2 cấp phê duyệt tuần tự</strong>: <code>PM duyệt cấp 1</code> (chuyển sang trạng thái mới <code>Chờ Admin duyệt cuối</code>) → sau đó <strong>chỉ Admin</strong> mới được bấm duyệt cấp 2 để chuyển sang <code>Đã duyệt</code> và bật <code>Xuất PDF</code> (Admin không được duyệt vượt cấp khi PM chưa duyệt cấp 1).</li>
            <li><strong>Thay đổi 2 (Ràng buộc lý do từ chối):</strong> Khi PM hoặc Admin chọn <em>"Không duyệt"</em>, ô <em>"Lý do không duyệt"</em> bắt buộc phải có độ dài từ <strong>20 đến 500 ký tự</strong> (sau khi cắt khoảng trắng đầu/cuối).</li>
          </ul>
          <p><strong>Yêu cầu:</strong> (a) Trình bày sự thay đổi của đặc tả trạng thái, CSDL, API và Use Case; (b) Xác định các Test Case ở Câu 2 cần sửa đổi; (c) Thiết kế bộ Test Case bổ sung mới bao phủ đầy đủ tình huống trên.</p>
        `,
        part3A: `
          <p><strong>a) Thay đổi Yêu cầu, Sơ đồ trạng thái &amp; Thiết kế dữ liệu:</strong></p>
          <ul>
            <li><strong>Thiết kế dữ liệu (Mục 4.4):</strong> Bảng <code>meetings</code> thêm cột <code>isCritical BOOLEAN DEFAULT FALSE</code>; cột <code>minutes_versions.status</code> mở rộng tập trạng thái thành <code>draft | pending_pm_approval | pending_admin_approval | approved</code>.</li>
            <li><strong>Luồng Use Case <code>UC-20</code> &amp; API:</strong> Tại <code>POST /workflow/meetings/:id/minutes/approve</code>: nếu <code>isCritical == false</code> → chuyển thẳng <code>approved</code> (<code>MSG-10</code>); nếu <code>isCritical == true</code> và đang <code>pending_pm_approval</code> → PM duyệt sẽ chuyển sang <code>pending_admin_approval</code> (chưa bật Xuất PDF, thông báo Admin); khi ở <code>pending_admin_approval</code> → chỉ Admin duyệt mới chuyển sang <code>approved</code> (<code>MSG-10</code>). Cả 2 cấp nếu bấm <em>"Không duyệt"</em> (kèm lý do <code>20..500</code> ký tự) đều trả biên bản về <code>draft</code> (<code>MSG-11</code>).</li>
          </ul>

          <p><strong>b) Xác định Test Case cũ ở Câu 2 giữ nguyên vs cần sửa đổi:</strong></p>
          <ul>
            <li><strong>Giữ nguyên cho Họp thường (<code>isCritical = false</code>):</strong> <code>TC_MM2_01, 02, 03, 04, 05, 09, 10, 11</code>.</li>
            <li><strong>BẮT BUỘC SỬA ĐỔI 3 Test Case:</strong>
              <ul>
                <li><span class="tc-status tc-mod">SỬA TC_MM2_06</span>: Bổ sung rõ tiền điều kiện <code>isCritical = false (Họp thường)</code> để giữ kết quả PM duyệt 1 bước là <code>Đã duyệt</code>.</li>
                <li><span class="tc-status tc-mod">SỬA TC_MM2_07</span>: Mở rộng điều kiện lỗi từ "để trống" thành <strong>"độ dài sau trim &lt; 20 ký tự hoặc &gt; 500 ký tự"</strong>.</li>
                <li><span class="tc-status tc-mod">SỬA TC_MM2_08</span>: Lý do mẫu <code>"Thiếu mốc deadline mục 3"</code> dài 24 ký tự (≥ 20 nên vẫn hợp lệ), cập nhật mô tả ràng buộc kiểm tra độ dài <code>[20..500]</code>.</li>
              </ul>
            </li>
          </ul>

          <p><strong>c) Bảng 7 Test Case Bổ sung mới (Kết hợp State Transition 2 cấp + BVA độ dài lý do):</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Mã TC mới</th><th>Kỹ thuật</th><th>Tiền điều kiện &amp; Dữ liệu Input</th><th>Kết quả mong đợi (Expected Output)</th></tr>
              </thead>
              <tbody>
                <tr><td><code>TC_MM2_NEW01</code> <span class="tc-status tc-new">MỚI</span></td><td>State Transition (Họp quan trọng - Cấp 1)</td><td><code>isCritical = true</code>, đang <code>Chờ PM duyệt</code> → PM nhấn "Duyệt biên bản".</td><td>Chuyển sang <code>Chờ Admin duyệt cuối</code>, <strong>nút Xuất PDF vẫn khóa</strong>, gửi thông báo cho Admin.</td></tr>
                <tr><td><code>TC_MM2_NEW02</code> <span class="tc-status tc-new">MỚI</span></td><td>State Transition (Họp quan trọng - Cấp 2)</td><td><code>isCritical = true</code>, đang <code>Chờ Admin duyệt cuối</code> → Admin nhấn "Duyệt biên bản".</td><td>Chuyển sang <code>Đã duyệt</code>, hiện <code>MSG-10</code>, mở tính năng <code>Xuất PDF</code>, ghi đủ 2 vết ký duyệt vào Nhật ký.</td></tr>
                <tr><td><code>TC_MM2_NEW03</code> <span class="tc-status tc-new">MỚI</span></td><td>Negative RBAC / Chặn vượt cấp</td><td><code>isCritical = true</code>, đang <code>Chờ PM duyệt</code> (PM chưa duyệt) → Admin gọi duyệt cấp cuối (hoặc PM cố duyệt tiếp ở bước 2).</td><td>Từ chối thao tác vượt cấp / sai thẩm quyền cấp duyệt (HTTP 403/400).</td></tr>
                <tr><td><code>TC_MM2_NEW04</code> <span class="tc-status tc-new">MỚI</span></td><td>State Transition (Admin từ chối ở Cấp 2)</td><td><code>isCritical = true</code>, đang <code>Chờ Admin duyệt cuối</code> → Admin nhấn "Không duyệt" với lý do 35 ký tự.</td><td>Trả biên bản về <code>Bản nháp</code> (<code>MSG-11</code>), thông báo cho cả Thư ký và PM; khi gửi lại phải duyệt lại từ Cấp 1.</td></tr>
                <tr><td><code>TC_MM2_NEW05</code> <span class="tc-status tc-new">MỚI</span></td><td>BVA Lý do <code>Min-</code> (19 ký tự)</td><td>PM nhấn "Không duyệt", nhập chuỗi đúng <strong>19 ký tự</strong> (kèm khoảng trắng đầu cuối: <code>"   Sai nội dung mục 2!   "</code> → sau trim = 19).</td><td>Chặn từ chối, báo lỗi: "Lý do không duyệt phải từ 20 đến 500 ký tự".</td></tr>
                <tr><td><code>TC_MM2_NEW06</code> <span class="tc-status tc-new">MỚI</span></td><td>BVA Lý do <code>Min</code> (20) &amp; <code>Max</code> (500)</td><td>Thử nghiệm với chuỗi đúng <strong>20 ký tự</strong> và chuỗi đúng <strong>500 ký tự</strong> sau trim.</td><td>Cả hai đều được chấp nhận, trả biên bản về <code>Bản nháp</code> kèm <code>MSG-11</code>.</td></tr>
                <tr><td><code>TC_MM2_NEW07</code> <span class="tc-status tc-new">MỚI</span></td><td>BVA Lý do <code>Max+</code> (501 ký tự)</td><td>PM nhấn "Không duyệt", dán đoạn văn bản dài <strong>501 ký tự</strong>.</td><td>Chặn lưu, báo lỗi vượt quá 500 ký tự tối đa.</td></tr>
              </tbody>
            </table>
          </div>
        `
      },
      {
        id: "mm-de-3",
        tabLabel: "Đề mẫu MM-03 (Luồng 3: Kanban & Trello)",
        title: "ĐỀ THI MẪU SỐ 3 — DỰ ÁN MEETINGMIND (LUỒNG 3: DUYỆT TASK, LÀM RÕ, KANBAN & ĐỒNG BỘ TRELLO/TELEGRAM)",
        owner: "Phù hợp trọng tâm: Nguyễn Trường Giang (B23DCCC054 — Phụ trách Luồng 3 & Thiết kế API)",
        refs: "Tham chiếu: BR-12..14, BR-18 • FR-19 → FR-25 • UC-21, UC-11, UC-12 • BPMN-06, BPMN-07",
        part1Q: `
          <p><strong>Câu 1 (Tiểu luận cá nhân áp vào dự án — 3.0 điểm):</strong></p>
          <ol>
            <li>Trong Luồng 3, hệ thống phải đồng thời tạo Task nội bộ, tạo thẻ Trello, gửi tin Telegram và quét đồng bộ 2 chiều mỗi ~15 giây. Hãy phân tích <strong>3 rủi ro chất lượng nghiêm trọng nhất</strong> của kiến trúc tích hợp này và giải thích vai trò của ràng buộc <code>action_items.reviewItemId (UNIQUE)</code> trong việc đảm bảo chất lượng dữ liệu.</li>
            <li>Áp dụng kỹ thuật <strong>Rà soát đặc tả (Chương 3)</strong> trên <code>FR-24, FR-25</code> và <code>UC-12</code>, hãy chỉ ra một <strong>xung đột quy tắc nghiệp vụ ngầm</strong> khi người dùng kéo thẻ sang cột <em>"Bị chặn"</em> trực tiếp trên giao diện Trello (bên ngoài MeetingMind) và đề xuất phương án xử lý trong đặc tả.</li>
          </ol>
        `,
        part1A: `
          <p><strong>1. Ba rủi ro chất lượng trọng yếu của Luồng 3 &amp; Vai trò của <code>unique reviewItemId</code>:</strong></p>
          <ul>
            <li><strong>Rủi ro 1 – Tạo trùng công việc khi double-click hoặc retry mạng:</strong> Khi PM bấm nút <em>"Duyệt"</em> 2 lần liên tiếp hoặc mạng lag gửi đúp request <code>POST /review-items/:id/approve</code>, nếu không có khoá duy nhất <code>action_items.reviewItemId</code> ở tầng PostgreSQL kết hợp khoá idempotency ở <code>integration-service</code>, hệ thống sẽ sinh 2 Task giống hệt nhau trên Kanban, tạo 2 thẻ Trello và bắn 2 tin nhắn rác vào Telegram (vi phạm <code>BR-12</code>).</li>
            <li><strong>Rủi ro 2 – Xung đột đồng bộ hai chiều (Data Race / Lost Update):</strong> Quy tắc <code>BR-18</code> dùng chiến lược <em>"hai bên cùng sửa thì lần sau cùng được giữ" (Last-Write-Wins)</em> với chu kỳ quét ~15s. Nếu đồng hồ hệ thống lệch hoặc Thành viên đổi trạng thái trên Kanban trong khi PM vừa đổi hạn chót trên Trello trong cùng cửa sổ 15s, việc ghi đè nguyên bản ghi thay vì cập nhật từng trường (field-level merge) sẽ làm mất thay đổi hợp lệ.</li>
            <li><strong>Rủi ro 3 – Lỗi dịch vụ bên ngoài làm gãy giao dịch nội bộ:</strong> Nếu Telegram Bot API hoặc Trello API tạm thời bảo trì (HTTP 503), việc thiết kế thông qua hàng đợi RabbitMQ + Outbox Pattern là bắt buộc để việc duyệt Task trên Kanban vẫn thành công ngay, còn tác vụ đồng bộ Trello/Telegram sẽ tự động retry nền mà không làm treo thao tác của PM.</li>
          </ul>
          <p><strong>2. Phát hiện rà soát cực đắt giá — Xung đột quy tắc "Bị chặn" giữa Trello và MeetingMind:</strong></p>
          <ul>
            <li>Trên MeetingMind, <code>FR-24 / BR-14</code> quy định: chuyển Task sang cột <strong><code>Bị chặn</code> bắt buộc phải nhập Lý do</strong> (nếu bỏ trống chặn bằng <code>MSG-14</code>). Tuy nhiên trên giao diện <strong>Trello</strong>, người dùng kéo thẻ sang danh sách <em>"Blocked / Bị chặn"</em> hoàn toàn tự do mà Trello không hề có Modal bắt nhập lý do!</li>
            <li>Khi <code>integration-service</code> quét thay đổi từ Trello về sau 15s: nếu từ chối cập nhật thì Kanban và Trello bị lệch trạng thái (vi phạm hậu điều kiện thống nhất <code>FR-25</code>); nếu cho cập nhật rỗng thì vi phạm ràng buộc <code>NOT NULL</code> của trường Lý do bị chặn!</li>
            <li><strong>Đề xuất chuẩn hóa đặc tả:</strong> Cho phép nhận trạng thái <code>Bị chặn</code> đồng bộ từ Trello về với lý do mặc định hệ thống tự điền <code>"[Đồng bộ từ Trello - Cần bổ sung lý do bị chặn]"</code> đồng thời gắn cờ cảnh báo nhắc người thực hiện cập nhật.</li>
          </ul>
        `,
        part2Q: `
          <p><strong>Câu 2 (Thực hành Thiết kế &amp; Thực hiện Kiểm thử trên <code>UC-21, UC-11, UC-12</code> — 4.0 điểm):</strong></p>
          <ol>
            <li>Lập <strong>Bảng quyết định</strong> cho chức năng Duyệt đề xuất công việc (<code>UC-21</code>) và Kéo thả cập nhật Task trên Kanban (<code>UC-12</code>).</li>
            <li>Thiết kế bảng <strong>10 Test Case thực hành chuẩn</strong> bao phủ đầy đủ: hỏi &amp; phản hồi làm rõ (<code>UC-11</code>), chặn duyệt khi thiếu người thực hiện (<code>MSG-13</code>), duyệt thành công đồng bộ Trello/Telegram (<code>MSG-12</code>), bấm Duyệt nhiều lần (Idempotency), gộp/loại đề xuất trùng, kéo sang <code>Bị chặn</code> thiếu/đủ lý do (<code>MSG-14, MSG-15</code>), phân quyền Thành viên kéo việc người khác / đổi hạn chót, hoàn tác UI khi mất mạng và đồng bộ ngược từ Trello ~15s.</li>
          </ol>
        `,
        part2A: `
          <p><strong>1. Bảng quyết định Kéo thả &amp; Cập nhật Task trên Kanban (<code>UC-12 / Bảng 2.2</code>):</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Điều kiện / Hành động</th><th>R1</th><th>R2</th><th>R3</th><th>R4</th><th>R5</th><th>R6</th></tr>
              </thead>
              <tbody>
                <tr><td>C1: Vai trò (PM-Admin / TV đúng việc mình / TV việc người khác)</td><td>TV (việc mình)</td><td>TV (việc mình)</td><td>TV (việc mình)</td><td>TV (việc người khác)</td><td>TV (việc mình)</td><td>PM / Admin</td></tr>
                <tr><td>C2: Thao tác (Đổi cột khác Bị chặn / Sang Bị chặn / Đổi Hạn-Người làm)</td><td>Sang Đang làm</td><td>Sang Bị chặn</td><td>Sang Bị chặn</td><td>Sang Đang làm</td><td>Đổi Hạn chót</td><td>Đổi Hạn &amp; Người làm</td></tr>
                <tr><td>C3: Có nhập Lý do bị chặn?</td><td>-</td><td>Không</td><td>Có</td><td>-</td><td>-</td><td>-</td></tr>
                <tr><td><strong>Kết quả hệ thống</strong></td><td><strong>Lưu MSG-15 + Sync Trello</strong></td><td><strong>Chặn, hiện MSG-14</strong></td><td><strong>Lưu MSG-15 + Sync Trello</strong></td><td><strong>Chặn 403, hoàn tác thẻ</strong></td><td><strong>Chặn 403 (chỉ PM/Admin)</strong></td><td><strong>Lưu MSG-15 + Sync Trello</strong></td></tr>
              </tbody>
            </table>
          </div>

          <p><strong>2. Bảng 10 Test Case Thực hành chuẩn cho Luồng 3 (<code>FR-19 → FR-25</code>):</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Mã TC</th><th>Truy vết &amp; Kỹ thuật</th><th>Các bước &amp; Dữ liệu kiểm thử (Input)</th><th>Kết quả mong đợi (Expected Output)</th><th>Thực thi</th></tr>
              </thead>
              <tbody>
                <tr><td><code>TC_MM3_01</code></td><td><code>FR-22 / UC-11</code><br/>Luồng mở rộng</td><td>Đề xuất thiếu hạn chót → PM mở Modal "Làm rõ", gửi câu hỏi cho Thành viên Giang → Giang mở Modal phản hồi hạn <code>25/12/2026</code>.</td><td>Trạng thái đề xuất chuyển <code>Chờ phản hồi</code> → <code>Đã phản hồi</code>; thông tin người làm &amp; hạn chót tự cập nhật vào thẻ đề xuất.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM3_02</code></td><td><code>FR-23 / UC-21 E1</code><br/>Negative Validation</td><td>Đề xuất đang để trống trường <code>Người thực hiện</code> → PM nhấn nút "Duyệt".</td><td>Chặn phê duyệt, không tạo Task, hiển thị đúng <code>MSG-13</code>: "Cần chọn người thực hiện trước khi phê duyệt công việc."</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM3_03</code></td><td><code>FR-23, FR-25 / UC-21</code><br/>End-to-End</td><td>PM chọn Người thực hiện = <code>Trà My</code>, Hạn = <code>26/12/2026</code>, Ưu tiên = <code>Cao</code> → Nhấn "Duyệt".</td><td>Hiện <code>MSG-12</code>; Task xuất hiện ở cột <code>Cần làm</code> trên Kanban; thẻ tương ứng được tạo trên Trello; tin báo việc mới gửi vào nhóm Telegram.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM3_04</code></td><td><code>BR-12 / DB Unique</code><br/>Idempotency</td><td>Giả lập mạng chậm, PM click đúp 3 lần liên tiếp vào nút "Duyệt" của cùng 1 đề xuất <code>RI-09</code>.</td><td>Nhờ ràng buộc duy nhất <code>reviewItemId</code>, hệ thống <strong>chỉ sinh tối đa 1 công việc</strong> trên Kanban và 1 thẻ Trello duy nhất.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM3_05</code></td><td><code>FR-21 / UC-21 A1</code><br/>Functional</td><td>Có 2 đề xuất trùng nội dung từ 2 câu thoại → PM chọn 2 đề xuất và nhấn "Gộp" (hoặc nhấn "Loại" đề xuất rác).</td><td>Đề xuất bị đóng/gộp gọn thành 1, lưu vết Nhật ký, đề xuất bị loại không xuất hiện trên Kanban hay Trello.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM3_06</code></td><td><code>FR-24 / UC-12 A1</code><br/>Negative State</td><td>Thành viên kéo Task của mình từ <code>Đang làm</code> sang cột <code>Bị chặn</code> → Mở Modal nhưng để trống ô Lý do rồi nhấn Lưu.</td><td>Chặn chuyển cột, hiển thị đúng <code>MSG-14</code>: "Vui lòng nhập lý do trước khi chuyển sang trạng thái Bị chặn."</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM3_07</code></td><td><code>FR-24 / UC-12 A1</code><br/>Positive State</td><td>Kéo Task sang <code>Bị chặn</code>, nhập lý do: <code>"Chờ API chứng thư ký số"</code> → Nhấn Lưu.</td><td>Hiện <code>MSG-15</code>, thẻ chuyển sang cột <code>Bị chặn</code> và đồng bộ trạng thái sang danh sách Blocked trên Trello.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM3_08</code></td><td><code>BR-14 / Bảng 2.2</code><br/>RBAC Security</td><td>Thành viên Định kéo thẻ Task của Trà My sang <code>Hoàn thành</code>, hoặc mở Task của chính mình để sửa trường <code>Hạn chót</code>.</td><td>Cả 2 thao tác đều bị chặn (403): Thành viên chỉ đổi được trạng thái việc của mình và không được đổi Hạn chót/Người làm.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM3_09</code></td><td><code>BR-14 / UC-12 E1</code><br/>Fault Tolerance</td><td>Ngắt kết nối mạng (DevTools Offline) ngay trước khi Thành viên kéo thả thẻ từ <code>Cần làm</code> sang <code>Đang làm</code>.</td><td>Giao diện tự động <strong>hoàn tác (rollback) thẻ quay về cột cũ <code>Cần làm</code></strong> và hiển thị thông báo lỗi mạng.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_MM3_10</code></td><td><code>FR-25 / UC-12 A2</code><br/>Đồng bộ 2 chiều</td><td>Trên Trello, đổi tên thẻ và kéo thẻ sang cột <code>Hoàn thành</code> → Chờ tối đa 15–20 giây trên MeetingMind.</td><td>Worker quét đồng bộ trong ~15 giây, cập nhật thẻ trên Kanban sang <code>Hoàn thành</code> và ghi Nhật ký <em>"Cập nhật từ Trello"</em>.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
              </tbody>
            </table>
          </div>
        `,
        part3Q: `
          <p><strong>Câu 3 (Phân tích Tình huống Bất ngờ tại Phòng thi — 3.0 điểm):</strong></p>
          <p><strong>Tình huống giảng viên đưa ra:</strong> Để áp dụng chuẩn quản trị Kanban tinh gọn, giảng viên yêu cầu bổ sung 2 quy tắc mới cho bảng Kanban (<code>FR-24, FR-25 / UC-12</code>):</p>
          <ul>
            <li><strong>Thay đổi 1 (Giới hạn WIP - Work In Progress):</strong> Mỗi Thành viên chỉ được có tối đa <strong>3 công việc ở cột <code>Đang làm</code></strong> tại cùng một thời điểm trong một dự án. Nếu chuyển công việc thứ 4 của người đó sang <code>Đang làm</code> (hoặc PM đổi người thực hiện một việc đang ở cột <code>Đang làm</code> sang người đã đủ 3 việc), hệ thống chặn và hiện <code>MSG-16: "Thành viên này đã chạm giới hạn tối đa 3 công việc Đang làm."</code></li>
            <li><strong>Thay đổi 2 (Ràng buộc luồng gỡ chặn):</strong> Công việc đang ở cột <strong><code>Bị chặn</code></strong> KHÔNG được phép chuyển thẳng sang cột <strong><code>Hoàn thành</code></strong>, mà bắt buộc phải chuyển về <strong><code>Đang làm</code></strong> trước.</li>
          </ul>
          <p><strong>Yêu cầu:</strong> (a) Phân tích thay đổi yêu cầu, thiết kế API/DB và xử lý đồng bộ Trello; (b) Xác định các Test Case ở Câu 2 bị ảnh hưởng cần sửa đổi; (c) Thiết kế bộ Test Case bổ sung mới.</p>
        `,
        part3A: `
          <p><strong>a) Phân tích thay đổi Yêu cầu, Thiết kế &amp; Đồng bộ Trello:</strong></p>
          <ul>
            <li><strong>Quy tắc <code>BR-14</code> &amp; API <code>PUT /workflow/tasks/:id</code>:</strong>
              <ol>
                <li>Kiểm tra ma trận chuyển trạng thái hợp lệ: nếu <code>oldStatus == 'blocked' &amp;&amp; newStatus == 'done'</code> → trả lỗi 400 chặn chuyển thẳng.</li>
                <li>Kiểm tra giới hạn WIP trong transaction: khi <code>newStatus == 'in_progress'</code> (hoặc đổi <code>assigneeId</code> của task đang <code>in_progress</code>), đếm <code>COUNT(*) FROM action_items WHERE projectId = P AND assigneeId = U AND status = 'in_progress'</code>; nếu <code>count &gt;= 3</code> → chặn và trả <code>MSG-16</code>.</li>
              </ol>
            </li>
            <li><strong>Xử lý đồng bộ hai chiều với Trello (<code>BR-18</code> — Điểm ăn điểm xuất sắc!):</strong> Nếu người dùng kéo thẻ trực tiếp trên Trello vi phạm 1 trong 2 luật trên (kéo từ Blocked thẳng sang Done hoặc vượt 3 thẻ Doing), khi <code>integration-service</code> quét về sau 15s, <code>core-service</code> sẽ từ chối chuyển trạng thái và chủ động <strong>đồng bộ đẩy ngược thẻ trên Trello quay về cột hợp lệ cũ</strong> kèm comment giải thích trên thẻ Trello để giữ tính nhất quán 2 chiều!</li>
          </ul>

          <p><strong>b) Xác định Test Case cũ cần sửa đổi:</strong></p>
          <ul>
            <li><span class="tc-status tc-mod">SỬA TC_MM3_08 &amp; R1 Bảng quyết định</span>: Mọi ca kiểm thử kéo thẻ sang cột <code>Đang làm</code> hoặc PM đổi người thực hiện phải bổ sung rõ tiền điều kiện <strong>"Số task <code>Đang làm</code> hiện tại của người nhận &lt; 3"</strong>.</li>
            <li><span class="tc-status tc-mod">SỬA TC_MM3_10</span>: Bổ sung rõ tiền điều kiện thẻ trên Trello trước khi kéo sang <code>Hoàn thành</code> phải đang ở <code>Cần làm</code> hoặc <code>Đang làm</code> (không phải đang ở <code>Bị chặn</code>).</li>
          </ul>

          <p><strong>c) Bảng 6 Test Case Bổ sung mới (BVA giới hạn WIP + State Transition + Trello Sync):</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Mã TC mới</th><th>Kỹ thuật</th><th>Tiền điều kiện &amp; Thao tác Input</th><th>Kết quả mong đợi (Expected Output)</th></tr>
              </thead>
              <tbody>
                <tr><td><code>TC_MM3_NEW01</code> <span class="tc-status tc-new">MỚI</span></td><td>BVA WIP Biên hợp lệ (<code>2 → 3</code> task)</td><td>Giang đang có <strong>2</strong> task ở <code>Đang làm</code> → Kéo task thứ 3 từ <code>Cần làm</code> sang <code>Đang làm</code>.</td><td>Chấp nhận lưu (<code>MSG-15</code>), Giang có đúng 3 task ở cột <code>Đang làm</code>, đồng bộ Trello.</td></tr>
                <tr><td><code>TC_MM3_NEW02</code> <span class="tc-status tc-new">MỚI</span></td><td>BVA WIP Vượt biên (<code>3 → 4</code> task)</td><td>Giang đang có <strong>3</strong> task ở <code>Đang làm</code> → Kéo task thứ 4 từ <code>Cần làm</code> sang <code>Đang làm</code>.</td><td>Chặn lưu, hoàn tác thẻ về <code>Cần làm</code>, hiển thị đúng <code>MSG-16</code>.</td></tr>
                <tr><td><code>TC_MM3_NEW03</code> <span class="tc-status tc-new">MỚI</span></td><td>Logic ẩn (PM đổi người thực hiện)</td><td>Giang đang có <strong>3</strong> task <code>Đang làm</code>; Task X của Định đang ở <code>Đang làm</code> → PM đổi Người thực hiện Task X sang Giang.</td><td>Chặn cập nhật, hiện <code>MSG-16</code> (vì nếu cho đổi thì Giang sẽ thành 4 task <code>Đang làm</code>!).</td></tr>
                <tr><td><code>TC_MM3_NEW04</code> <span class="tc-status tc-new">MỚI</span></td><td>Negative State Transition</td><td>Task đang ở cột <code>Bị chặn</code> → Kéo thả trực tiếp sang cột <code>Hoàn thành</code>.</td><td>Chặn chuyển trạng thái, hoàn tác thẻ về <code>Bị chặn</code>, báo lỗi yêu cầu chuyển qua <code>Đang làm</code> trước.</td></tr>
                <tr><td><code>TC_MM3_NEW05</code> <span class="tc-status tc-new">MỚI</span></td><td>Valid State Path (Gỡ chặn đúng quy trình)</td><td>Task đang ở <code>Bị chặn</code> (người làm đang có 2 task <code>Đang làm</code>) → Kéo về <code>Đang làm</code> (Lưu) → Kéo tiếp sang <code>Hoàn thành</code>.</td><td>Cả 2 bước đều thành công (<code>MSG-15</code>), số task <code>Đang làm</code> tăng lên 3 rồi giảm về 2, đồng bộ Trello chuẩn.</td></tr>
                <tr><td><code>TC_MM3_NEW06</code> <span class="tc-status tc-new">MỚI</span></td><td>Integration Conflict (Vi phạm từ phía Trello)</td><td>Task đang ở <code>Bị chặn</code> → Người dùng mở Trello kéo thẳng thẻ sang cột <code>Done</code> → Chờ chu kỳ quét ~15s.</td><td><code>core-service</code> từ chối chuyển thẳng sang Done và đẩy đồng bộ ngược đưa thẻ Trello về lại cột <code>Blocked</code> kèm ghi chú Nhật ký.</td></tr>
              </tbody>
            </table>
          </div>
        `
      }
    ]
  },

  sschool: {
    name: "Dự án 2: Hệ thống Quản lý Giáo dục số S-SCHOOL",
    overviewHtml: `
      <article class="section-card">
        <h3>🗂️ Hồ sơ Tra cứu nhanh Dự án S-SCHOOL (Chuẩn bị vào phòng thi) <span class="badge badge-practice">5 Thành viên • 5 Module • AWS</span></h3>
        <p><strong>Kiến trúc &amp; Hiện trạng:</strong> Gồm 4 dịch vụ <code>SSO-QLDO</code>, <code>CORE-SCHOOL</code>, <code>FINANCE</code>, <code>WORK-CORE</code> kết nối qua <strong>AWS API Gateway</strong>. <code>SSO</code> và <code>Core-school</code> đã có tài liệu API <strong>Swagger</strong>; Web <code>Core-school</code> và <code>Finance</code> đã triển khai trên Cloud đang kiểm thử. Các thành viên: <strong>Mã Hồng Long</strong> (<code>B23DCCC103</code> - Trưởng nhóm, FE), <strong>Lê Văn Ánh</strong> (<code>B23DCCC015</code> - BE, DevOps), <strong>Bùi Đức Duy Anh</strong> (<code>B23DCCC003</code> - FE), <strong>Lê Việt Thành</strong> (<code>B23DCCC151</code> - Tester), <strong>Đỗ Đức Phong</strong> (<code>B23DCCC127</code> - BE).</p>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Module / WBS</th>
                <th>Yêu cầu &amp; Use Case</th>
                <th>Tác nhân chính</th>
                <th>Quy tắc nghiệp vụ cốt lõi (BR) &amp; Điểm mở trong SRS</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Module 1 (1.1)</strong><br/>Hồ sơ GV &amp; Phân công</td>
                <td><code>FR-01</code> • <code>UC-01</code><br/>Phân công GV chủ nhiệm</td>
                <td>Ban giám hiệu</td>
                <td><code>BR-01:</code> Một lớp chỉ có <strong>một GVCN hiện hành</strong> trong một niên học; nếu đã có chủ nhiệm khác thì từ chối chồng lấn và giữ nguyên dữ liệu cũ (<code>NFR-02</code>).</td>
              </tr>
              <tr>
                <td><strong>Module 2 (2.1)</strong><br/>Hồ sơ HS &amp; Điểm danh</td>
                <td><code>FR-02</code> • <code>UC-02</code><br/>Điểm danh học sinh</td>
                <td>Giáo viên chủ nhiệm</td>
                <td><code>BR-02:</code> Ghi nhận theo <strong>buổi</strong> với đúng 4 trạng thái: <code>Có mặt, Vắng có phép, Vắng không phép, Đi muộn</code>. Từ chối HS ngoài lớp; dữ liệu buổi khác không đổi.</td>
              </tr>
              <tr>
                <td><strong>Module 3 (3.1)</strong><br/>Sổ điểm &amp; Đánh giá</td>
                <td><code>FR-03</code> • <code>UC-03</code><br/>Nhập điểm KT định kỳ</td>
                <td>Giáo viên bộ môn</td>
                <td><code>BR-03:</code> Thang điểm 10 (<code>0..10</code>); đúng phân công lớp/môn; không sửa điểm khi <strong>sổ đã khóa</strong> nếu chưa có phê duyệt mở khóa. <em>(SRS tự nhận: điểm lẻ &amp; điểm trống chưa đặc tả đầy đủ!)</em></td>
              </tr>
              <tr>
                <td><strong>Module 4 (4.1)</strong><br/>Học bạ số &amp; Ký số</td>
                <td><code>FR-04</code> • <code>UC-04</code><br/>Ký số học bạ điện tử</td>
                <td>GVBM, GVCN, Hiệu trưởng, Văn thư + Dịch vụ ký số</td>
                <td><code>BR-04:</code> Thứ tự 4 cấp cứng: <code>GV bộ môn → GV chủ nhiệm → Hiệu trưởng → Văn thư đóng dấu</code>. Cấm ký vượt cấp; hoàn tất đủ 4 cấp chuyển <code>Đã ký</code> (chưa mặc định công bố), lưu nhật ký ký (<code>NFR-03</code>).</td>
              </tr>
              <tr>
                <td><strong>Module 5 (5.1)</strong><br/>Thu chi &amp; Học phí</td>
                <td><code>FR-05</code> • <code>UC-05</code><br/>Tính số tiền phải thu</td>
                <td>Kế toán</td>
                <td><code>BR-05:</code> <code>Số phải thu = Tiền gốc − Miễn giảm − Hoàn bù hợp lệ</code>; phân biệt học phí với khoản dịch vụ. <em>(SRS tự nhận: giới hạn tỷ lệ, xử lý số âm &amp; nhiều chính sách đồng thời chưa đặc tả đầy đủ!)</em></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style="margin-bottom:0;"><strong>4 Yêu cầu Phi chức năng (NFR):</strong> <code>NFR-01</code> Phân quyền đúng vai trò/trường/phạm vi • <code>NFR-02</code> Toàn vẹn dữ liệu (thao tác bị từ chối không làm hỏng dữ liệu đã lưu) • <code>NFR-03</code> Truy vết người thực hiện/thời điểm ký &amp; sửa điểm • <code>NFR-04</code> Hiệu năng API thông thường &lt; 2 giây (<em>điều kiện tải đo chưa được quy định trong báo cáo gốc!</em>).</p>
      </article>
    `,
    exams: [
      {
        id: "ss-de-1",
        tabLabel: "Đề mẫu SS-01 (Phân công GVCN & Điểm danh)",
        title: "ĐỀ THI MẪU SỐ 1 — DỰ ÁN S-SCHOOL (MODULE 1 & 2: PHÂN CÔNG GVCN & ĐIỂM DANH HỌC SINH)",
        owner: "Áp dụng cho: FR-01, FR-02 • UC-01, UC-02 • BR-01, BR-02 • NFR-01, NFR-02, NFR-04",
        refs: "Dịch vụ liên quan: SSO-QLDO & CORE-SCHOOL trên AWS API Gateway",
        part1Q: `
          <p><strong>Câu 1 (Tiểu luận cá nhân áp vào dự án — 3.0 điểm):</strong></p>
          <ol>
            <li>Phân tích ý nghĩa của hai yêu cầu phi chức năng <code>NFR-01 (Phân quyền đa trường/vai trò)</code> và <code>NFR-02 (Toàn vẹn dữ liệu)</code> đối với hệ thống quản lý giáo dục tập trung S-School. Nếu nhóm chỉ thực hiện kiểm thử vào cuối dự án trước ngày bàn giao, hãy nêu <strong>2 rủi ro lớn về chất lượng/chi phí</strong> và đề xuất <strong>2 biện pháp cải thiện theo SQA</strong> (Chương 2).</li>
            <li>Rà soát đặc tả <code>FR-01 / UC-01</code>, <code>FR-02 / UC-02</code> và <code>NFR-04</code> bằng Checklist Chương 3: chỉ ra <strong>3 điểm thiếu sót trong tài liệu SRS hiện tại</strong> khiến lập trình viên và kiểm thử viên dễ hiểu lệch nhau.</li>
          </ol>
        `,
        part1A: `
          <p><strong>1. Vai trò của <code>NFR-01, NFR-02</code> &amp; Rủi ro kiểm thử muộn:</strong></p>
          <ul>
            <li><strong>Ý nghĩa sống còn trên S-School:</strong> S-School là nền tảng tập trung nhiều trường học. Nếu vi phạm <code>NFR-01</code>, Ban giám hiệu trường A hoặc GVCN lớp 10A1 có thể xem/sửa nhầm hồ sơ điểm danh của lớp 10A2 hoặc trường B (rò rỉ dữ liệu giáo dục). Nếu vi phạm <code>NFR-02</code>, khi một yêu cầu phân công GVCN chồng lấn bị từ chối nhưng transaction không rollback sạch, lớp học có thể bị mất hoặc ghi đè GVCN hiện hành hợp lệ.</li>
            <li><strong>2 Rủi ro khi chỉ kiểm thử ở cuối dự án:</strong> (1) Lỗi kiến trúc phân quyền multi-tenant ở <code>SSO-QLDO</code> và <code>CORE-SCHOOL</code> phát hiện muộn khiến chi phí đập đi sửa lại tăng gấp hàng chục lần (theo thống kê Capers Jones); (2) Áp lực sát hạn bàn giao khiến đội kiểm thử cắt bớt các ca kiểm thử biên/ngoại lệ, làm lọt lỗi nghiêm trọng ra môi trường thật.</li>
            <li><strong>2 Biện pháp SQA cải thiện:</strong> (1) Áp dụng <strong>Mô hình chữ V (V-Model)</strong>: thiết kế Test Case và rà soát đặc tả (Inspection/SRSR) ngay từ khi chốt SRS và Swagger API; (2) Kết hợp kiểm thử tĩnh + Unit Test ở tầng Dev và kiểm thử tích hợp API sớm bằng Postman ngay khi từng endpoint hoàn tất.</li>
          </ul>
          <p><strong>2. Ba lỗ hổng đặc tả phát hiện qua Rà soát SRS S-School:</strong></p>
          <ul>
            <li><em>Thiếu luồng thay thế đổi GVCN giữa năm học (<code>FR-01</code>):</em> <code>BR-01</code> cấm phân công khi lớp đã có GVCN hiện hành, nhưng chưa đặc tả quy trình <em>"Kết thúc hiệu lực / Miễn nhiệm GVCN cũ để bàn giao cho GVCN mới"</em> khi giáo viên nghỉ thai sản hoặc chuyển công tác giữa niên học.</li>
            <li><em>Thiếu ràng buộc khóa thời gian điểm danh (<code>FR-02</code>):</em> Chưa quy định GVCN có được điểm danh cho ngày học trong tương lai hoặc sửa lại điểm danh của các buổi học đã qua từ học kỳ trước hay không.</li>
            <li><em>Tiêu chí <code>NFR-04</code> chưa khả kiểm (Untestable NFR):</em> Ghi <em>"API thông thường phản hồi dưới 2 giây; điều kiện tải đo chưa được quy định"</em> → Cần chuẩn hóa rõ: phản hồi &lt; 2s ở phân vị 95th percentile dưới mức tải 500 giáo viên điểm danh đồng thời lúc 7h00 sáng đầu giờ học!</li>
          </ul>
        `,
        part2Q: `
          <p><strong>Câu 2 (Thực hành Thiết kế &amp; Thực hiện Kiểm thử trên <code>UC-01</code> &amp; <code>UC-02</code> — 4.0 điểm):</strong></p>
          <ol>
            <li>Lập <strong>Bảng quyết định</strong> cho chức năng <code>UC-01 – Phân công giáo viên chủ nhiệm</code> và xác định các <strong>Lớp tương đương</strong> cho chức năng <code>UC-02 – Điểm danh học sinh</code>.</li>
            <li>Thiết kế bảng <strong>10 Test Case thực hành chuẩn</strong> cho <code>UC-01</code> và <code>UC-02</code> (bao phủ luồng chính, phân công chồng lấn giữ nguyên dữ liệu cũ theo <code>NFR-02</code>, giáo viên đã nghỉ việc/khác trường, đủ 4 trạng thái chuyên cần hợp lệ, mã trạng thái lạ qua API, học sinh ngoài lớp và tính cô lập không làm đổi dữ liệu buổi học khác).</li>
          </ol>
        `,
        part2A: `
          <p><strong>1. Bảng quyết định <code>UC-01</code> &amp; Phân lớp tương đương <code>UC-02</code>:</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Điều kiện <code>UC-01</code></th><th>R1</th><th>R2</th><th>R3</th><th>R4</th><th>R5</th></tr>
              </thead>
              <tbody>
                <tr><td>C1: Người thao tác là BGH đúng trường?</td><td>Y</td><td>Y</td><td>Y</td><td>Y</td><td>N (GV / Kế toán / BGH trường khác)</td></tr>
                <tr><td>C2: GV được chọn đang công tác tại trường?</td><td>Y</td><td>Y</td><td>N (Đã nghỉ/chuyển)</td><td>Y</td><td>-</td></tr>
                <tr><td>C3: Lớp đã có GVCN hiện hành khác trong niên học?</td><td>N (Chưa có)</td><td>Y (Đã có)</td><td>N</td><td>N (Nhưng GV này đã CN lớp khác*)</td><td>-</td></tr>
                <tr><td><strong>Hành động mong đợi</strong></td><td><strong>Lưu phân công thành công</strong></td><td><strong>Từ chối chồng lấn, giữ dữ liệu cũ</strong></td><td><strong>Từ chối: GV không hợp lệ</strong></td><td><strong>Kiểm tra xung đột kiêm nhiệm</strong></td><td><strong>Từ chối 403 Forbidden</strong></td></tr>
              </tbody>
            </table>
          </div>
          <p><strong>Phân lớp tương đương <code>UC-02</code> (Trạng thái chuyên cần):</strong> 4 lớp hợp lệ rời rạc: <code>{Có mặt}</code>, <code>{Vắng có phép}</code>, <code>{Vắng không phép}</code>, <code>{Đi muộn}</code>; 2 lớp không hợp lệ: <code>{Để trống / NULL}</code> và <code>{Mã trạng thái ngoài danh mục, VD: "BO_TIET"}</code>.</p>

          <p><strong>2. Bảng 10 Test Case Thực hành chi tiết cho <code>UC-01</code> &amp; <code>UC-02</code>:</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Mã TC</th><th>Truy vết &amp; Kỹ thuật</th><th>Tiền điều kiện &amp; Dữ liệu kiểm thử (Input)</th><th>Kết quả mong đợi (Expected Output)</th><th>Thực thi</th></tr>
              </thead>
              <tbody>
                <tr><td><code>TC_SS1_01</code></td><td><code>UC-01 / BR-01</code><br/>Decision Table R1</td><td>BGH Trường THPT A đăng nhập; Lớp <code>10A1</code> niên học <code>2026-2027</code> chưa có GVCN → Chọn GV <code>Nguyễn Văn An</code>, ngày hiệu lực <code>05/09/2026</code>.</td><td>Lưu thành công; màn hình hiển thị GVCN hiện hành của lớp <code>10A1</code> là <code>Nguyễn Văn An</code>.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS1_02</code></td><td><code>UC-01 / BR-01, NFR-02</code><br/>Decision Table R2</td><td>Lớp <code>10A1</code> đang có GVCN hiện hành là <code>Nguyễn Văn An</code> → BGH tiếp tục tạo phân công GV <code>Trần Thị Bình</code> làm GVCN lớp <code>10A1</code> cùng niên học.</td><td>Hệ thống <strong>từ chối phân công chồng lấn</strong>, báo lỗi xung đột; truy vấn lại CSDL xác nhận GVCN của <code>10A1</code> vẫn giữ nguyên là <code>Nguyễn Văn An</code>.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS1_03</code></td><td><code>UC-01 / NFR-01</code><br/>Cross-Tenant RBAC</td><td>BGH Trường THPT B gửi API phân công GV cho lớp <code>10A1</code> thuộc Trường THPT A (hoặc GV bộ môn gọi API phân công).</td><td><code>SSO / CORE-SCHOOL</code> chặn truy cập sai phạm vi trường/vai trò (HTTP 403), dữ liệu không đổi.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS1_04</code></td><td><code>UC-01</code><br/>Precondition Invalid</td><td>BGH chọn hồ sơ GV có trạng thái <code>Đã nghỉ việc</code> để gán chủ nhiệm cho lớp <code>10A2</code>.</td><td>Hệ thống từ chối lưu, thông báo chỉ được phân công giáo viên đang công tác.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS1_05</code></td><td><code>UC-02 / BR-02</code><br/>EP 4 trạng thái hợp lệ</td><td>GVCN lớp <code>10A1</code> chọn Ngày <code>17/12/2026</code>, Buổi <code>Sáng</code> → Đánh dấu HS1: <code>Có mặt</code>, HS2: <code>Vắng có phép</code>, HS3: <code>Vắng không phép</code>, HS4: <code>Đi muộn</code> → Lưu.</td><td>Lưu điểm danh thành công, tải lại trang hiển thị chính xác cả 4 trạng thái của từng học sinh để tổng hợp chuyên cần.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS1_06</code></td><td><code>UC-02 / NFR-02</code><br/>Cô lập dữ liệu buổi</td><td>Buổi <code>Sáng 17/12/2026</code> đã lưu HS2 = <code>Vắng có phép</code> → GVCN chọn Buổi <code>Chiều 17/12/2026</code>, lưu HS2 = <code>Có mặt</code>.</td><td>Buổi Chiều lưu <code>Có mặt</code>; kiểm tra lại Buổi Sáng của HS2 vẫn giữ nguyên <code>Vắng có phép</code> (dữ liệu buổi khác không đổi).</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS1_07</code></td><td><code>UC-02</code><br/>Negative API Payload</td><td>GVCN gửi API lưu điểm danh lớp <code>10A1</code> nhưng chèn thêm mã <code>studentId = HS_10A2_05</code> (học sinh thuộc lớp <code>10A2</code>).</td><td>Từ chối lưu dữ liệu học sinh ngoài lớp (HTTP 400), không ghi nhận bản ghi sai lớp.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS1_08</code></td><td><code>UC-02 / BR-02</code><br/>EP Trạng thái sai</td><td>Gọi API điểm danh với trường <code>status = "TRON_HOC"</code> (ngoài 4 giá trị enum quy định).</td><td>Từ chối lưu, trả lỗi validation trạng thái chuyên cần không hợp lệ.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS1_09</code></td><td><code>UC-02 / NFR-01</code><br/>RBAC Sai lớp</td><td>GVCN lớp <code>10A2</code> thử truy cập và lưu điểm danh cho danh sách học sinh lớp <code>10A1</code>.</td><td>Từ chối quyền thao tác trên lớp không được phân công chủ nhiệm (403 Forbidden).</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS1_10</code></td><td><code>NFR-04</code><br/>Performance</td><td>Dùng JMeter giả lập 100 GVCN cùng tải danh sách lớp (45 HS/lớp) và bấm Lưu điểm danh đầu giờ.</td><td>Thời gian phản hồi API <code>GET</code> và <code>POST</code> điểm danh đều đạt <strong>dưới 2000ms (2 giây)</strong>, tỷ lệ lỗi 0%.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
              </tbody>
            </table>
          </div>
        `,
        part3Q: `
          <p><strong>Câu 3 (Phân tích Tình huống Bất ngờ tại Phòng thi — 3.0 điểm):</strong></p>
          <p><strong>Tình huống giảng viên đưa ra:</strong> Nhà trường yêu cầu điều chỉnh nghiệp vụ cho Module 1 và Module 2 như sau:</p>
          <ul>
            <li><strong>Thay đổi 1 (Bàn giao / Thay thế GVCN theo khoảng thời gian hiệu lực):</strong> Thay vì chỉ lưu 1 GVCN cố định cả năm, mỗi bản ghi phân công có cặp <code>[tuNgay, denNgay]</code> trong niên học. Cho phép một lớp có nhiều đợt phân công GVCN trong cùng niên học (VD: GVCN tạm thời thay GV nghỉ thai sản) <strong>miễn là khoảng ngày hiệu lực <code>[tuNgay, denNgay]</code> không giao nhau (không chồng lấn ngày)</strong>.</li>
            <li><strong>Thay đổi 2 (Quy tắc cộng dồn Đi muộn):</strong> Khi lưu điểm danh (<code>UC-02</code>), nếu một học sinh tích lũy chạm mốc <strong>đúng bội số của 3 buổi <code>Đi muộn</code></strong> trong cùng một tháng, hệ thống tự động sinh bản ghi cảnh báo chuyên cần quy đổi tương đương <strong>1 buổi <code>Vắng không phép</code></strong> và gửi thông báo cho Phụ huynh.</li>
          </ul>
          <p><strong>Yêu cầu:</strong> (a) Phân tích cách sửa đổi quy tắc <code>BR-01, BR-02</code> và thiết kế xử lý; (b) Chỉ rõ Test Case nào ở Câu 2 cần thay đổi; (c) Thiết kế bộ Test Case bổ sung mới (đặc biệt kiểm tra biên giao thoa ngày và biên số buổi đi muộn).</p>
        `,
        part3A: `
          <p><strong>a) Sửa đổi Yêu cầu &amp; Thiết kế thuật toán kiểm tra:</strong></p>
          <ul>
            <li><strong>Cập nhật <code>BR-01</code> &amp; Thuật toán chống chồng lấn khoảng thời gian:</strong> Đổi từ kiểm tra <em>"đã tồn tại bản ghi trong niên học"</em> sang kiểm tra điều kiện giao nhau của 2 đoạn thời gian <code>[start1, end1]</code> và <code>[start2, end2]</code>: Ràng buộc <code>start2 &lt;= end2</code> nằm trọn trong niên học, và <strong>từ chối nếu <code>NOT (end2 &lt; start1 OR start2 &gt; end1)</code></strong> (tức <code>start2 &lt;= end1 AND end2 &gt;= start1</code> — kể cả trùng đúng 1 ngày biên cũng là chồng lấn!).</li>
            <li><strong>Cập nhật <code>BR-02 / UC-02</code>:</strong> Sau khi lưu điểm danh trạng thái <code>Đi muộn</code> (và lưu ý cả trường hợp sửa từ <code>Đi muộn</code> sang <code>Có mặt</code> phải trừ ngược lại!), hệ thống đếm tổng số buổi <code>Đi muộn</code> trong tháng <code>M</code> của học sinh đó: nếu <code>lateCount % 3 == 0</code> (3, 6, 9...) → kích hoạt cảnh báo quy đổi 1 buổi vắng không phép gửi Phụ huynh.</li>
          </ul>

          <p><strong>b) Xác định Test Case cũ ở Câu 2 cần sửa đổi:</strong></p>
          <ul>
            <li><span class="tc-status tc-mod">SỬA TC_SS1_01</span>: Input bổ sung thêm trường <code>denNgay = 31/12/2026</code> (thay vì chỉ có thời điểm bắt đầu hiệu lực).</li>
            <li><span class="tc-status tc-mod">SỬA TC_SS1_02</span>: Làm rõ dữ liệu chồng lấn là <strong>2 khoảng ngày giao nhau</strong> (VD: GV An <code>05/09/2026 – 31/12/2026</code>, phân công GV Bình <code>01/11/2026 – 31/05/2027</code> → Từ chối do giao đoạn <code>01/11 – 31/12</code>).</li>
          </ul>

          <p><strong>c) Bảng 6 Test Case Bổ sung mới (BVA Biên ngày tiếp giáp + Biên bội số 3 buổi Đi muộn):</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Mã TC mới</th><th>Kỹ thuật</th><th>Dữ liệu kiểm thử (Input)</th><th>Kết quả mong đợi (Expected Output)</th></tr>
              </thead>
              <tbody>
                <tr><td><code>TC_SS1_NEW01</code> <span class="tc-status tc-new">MỚI</span></td><td>BVA Biên ngày tiếp giáp hợp lệ (<code>end1 + 1 ngày</code>)</td><td>GV An chủ nhiệm <code>05/09/2026 – 31/12/2026</code> → Phân công GV Bình từ <strong><code>01/01/2027 – 31/05/2027</code></strong>.</td><td><strong>Chấp nhận lưu hợp lệ!</strong> Hai giai đoạn nối tiếp khít nhau không chồng lấn ngày nào.</td></tr>
                <tr><td><code>TC_SS1_NEW02</code> <span class="tc-status tc-new">MỚI</span></td><td>BVA Chồng lấn đúng 1 ngày biên (<code>start2 == end1</code>)</td><td>GV An <code>05/09/2026 – 31/12/2026</code> → Phân công GV Bình từ <strong><code>31/12/2026 – 31/05/2027</code></strong>.</td><td><strong>Từ chối lưu</strong> vì ngày <code>31/12/2026</code> lớp sẽ có 2 GVCN cùng hiệu lực (vi phạm BR-01 mới).</td></tr>
                <tr><td><code>TC_SS1_NEW03</code> <span class="tc-status tc-new">MỚI</span></td><td>Negative Date Logic (<code>tuNgay &gt; denNgay</code>)</td><td>Nhập <code>tuNgay = 15/03/2027</code>, <code>denNgay = 01/03/2027</code>.</td><td>Từ chối lưu, báo lỗi ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.</td></tr>
                <tr><td><code>TC_SS1_NEW04</code> <span class="tc-status tc-new">MỚI</span></td><td>BVA Đi muộn <code>Min-</code> (Lần thứ 2 trong tháng)</td><td>HS4 đã có 1 buổi <code>Đi muộn</code> trong tháng 12 → Lưu thêm buổi <code>Đi muộn</code> thứ <strong>2</strong>.</td><td>Lưu điểm danh thành công, tổng = 2 (&lt; 3) nên <strong>chưa</strong> sinh cảnh báo quy đổi vắng không phép.</td></tr>
                <tr><td><code>TC_SS1_NEW05</code> <span class="tc-status tc-new">MỚI</span></td><td>BVA Đi muộn chạm ngưỡng (Lần thứ 3 trong tháng)</td><td>HS4 đã có 2 buổi <code>Đi muộn</code> trong tháng 12 → Lưu buổi <code>Đi muộn</code> thứ <strong>3</strong>.</td><td>Lưu thành công, tự động ghi nhận <strong>1 lần quy đổi Vắng không phép</strong> trong tổng hợp chuyên cần và bắn thông báo cho Phụ huynh.</td></tr>
                <tr><td><code>TC_SS1_NEW06</code> <span class="tc-status tc-new">MỚI</span></td><td>Edge Case (Sửa giảm trạng thái Đi muộn &amp; Reset qua tháng mới)</td><td>(a) Sửa buổi Đi muộn thứ 3 của tháng 12 về <code>Có mặt</code>; hoặc (b) HS có 2 buổi Đi muộn tháng 12 + 1 buổi Đi muộn ngày <code>02/01</code> tháng sau.</td><td>(a) Thu hồi bản ghi quy đổi vắng không phép do về lại 2 buổi; (b) Sang tháng mới bộ đếm reset về 1 nên không cộng dồn với tháng 12.</td></tr>
              </tbody>
            </table>
          </div>
        `
      },
      {
        id: "ss-de-2",
        tabLabel: "Đề mẫu SS-02 (Nhập điểm & Ký số học bạ)",
        title: "ĐỀ THI MẪU SỐ 2 — DỰ ÁN S-SCHOOL (MODULE 3 & 4: NHẬP ĐIỂM ĐỊNH KỲ & KÝ SỐ HỌC BẠ 4 CẤP)",
        owner: "Áp dụng cho: FR-03, FR-04 • UC-03, UC-04 • BR-03, BR-04 • NFR-01, NFR-02, NFR-03",
        refs: "Tích hợp: CORE-SCHOOL ↔ Dịch vụ ký số bên ngoài (Digital Signature Service)",
        part1Q: `
          <p><strong>Câu 1 (Tiểu luận cá nhân áp vào dự án — 3.0 điểm):</strong></p>
          <ol>
            <li>Trong mục 4.3 của tài liệu SRS S-School có ghi nhận: <em>"Quy tắc điểm lẻ và điểm trống phụ thuộc cấu hình chưa được đặc tả đầy đủ"</em>. Dưới góc độ Đảm bảo chất lượng phần mềm (Chương 1, 2, 3), hãy phân tích hậu quả nếu nhóm lập trình cứ thế code mà không làm rõ đặc tả này, và đề xuất quy tắc chuẩn hóa đầy đủ.</li>
            <li>Đối với chức năng <code>FR-04 – Ký số học bạ điện tử</code> có giao tiếp với <strong>Dịch vụ ký số bên ngoài</strong>, hãy giải thích cách sử dụng <strong>Test Stub</strong> khi kiểm thử sớm module <code>CORE-SCHOOL</code> và những lỗi tích hợp nào chỉ phát hiện được khi chạy <strong>Integration Test</strong> với dịch vụ ký số thật (Chương 4).</li>
          </ol>
        `,
        part1A: `
          <p><strong>1. Hậu quả của đặc tả điểm lẻ / điểm trống mơ hồ &amp; Đề xuất chuẩn hóa:</strong></p>
          <ul>
            <li><strong>Hậu quả thực tế:</strong> (1) Frontend có thể cho nhập <code>8.25</code> (2 chữ số thập phân) trong khi Backend hoặc module tổng hợp học bạ (<code>FR-04</code>) chỉ làm tròn 1 chữ số thập phân (<code>8.3</code>) gây <strong>sai lệch điểm trung bình môn trên học bạ ký số</strong>; (2) Nếu "điểm trống" không phân biệt rõ giữa <em>"Chưa nhập (NULL — chặn không cho chốt học bạ để ký số)"</em> với <em>"0 điểm"</em>, hệ thống có thể ép kiểu <code>NULL → 0</code> làm học sinh bị trượt oan hoặc cho phép ký số học bạ khi còn thiếu điểm môn học!</li>
            <li><strong>Đề xuất chuẩn hóa SRS trước khi code:</strong> Quy định rõ miền điểm số thực <code>0.0 ≤ đ ≤ 10.0</code>, làm tròn tối đa 1 (hoặc 2) chữ số thập phân thống nhất toàn hệ thống, hỗ trợ cả dấu chấm/phẩy trên UI; cho phép lưu nháp khi còn ô điểm trống (<code>NULL</code>), nhưng <strong>chặn khóa sổ / chặn chuyển sang phiên ký học bạ <code>FR-04</code> nếu còn bất kỳ học sinh nào có điểm <code>NULL</code></strong>.</li>
          </ul>
          <p><strong>2. Áp dụng Test Stub &amp; Kiểm thử tích hợp cho Dịch vụ ký số (<code>FR-04</code>):</strong></p>
          <ul>
            <li><strong>Dùng Test Stub ở giai đoạn Unit / Module Test:</strong> Khi nhà cung cấp Dịch vụ ký số bên ngoài (CA/HSM) chưa cấp môi trường sandbox hoặc tốn phí mỗi lượt ký, lập trình viên tạo <code>SignatureServiceStub</code> nhận <code>(hocBaId, certId)</code> và trả về ngay mã băm chữ ký giả lập thành công (hoặc giả lập mã lỗi chứng thư hết hạn) để kiểm thử trọn vẹn luồng chuyển trạng thái 4 cấp và ghi nhật ký (<code>NFR-03</code>) trong <code>CORE-SCHOOL</code>.</li>
            <li><strong>Lỗi chỉ phát hiện được ở Integration Test thật:</strong> Sai định dạng chứng thư số X.509/base64 payload, lỗi lệch chuẩn mã hóa/ký tự tiếng Việt trên PDF học bạ, lỗi timeout mạng khi CA phản hồi quá chậm (> 10s), hoặc lỗi bất đồng bộ khi CA đã ký xong nhưng kết nối đứt trước khi <code>CORE-SCHOOL</code> kịp lưu trạng thái.</li>
          </ul>
        `,
        part2Q: `
          <p><strong>Câu 2 (Thực hành Thiết kế &amp; Thực hiện Kiểm thử trên <code>UC-03</code> &amp; <code>UC-04</code> — 4.0 điểm):</strong></p>
          <ol>
            <li>Áp dụng <strong>EP + BVA</strong> cho miền điểm thang 10 (giả sử bước điểm nhỏ nhất <code>0.1</code>) kết hợp điều kiện phân công &amp; khóa sổ điểm (<code>BR-03</code>).</li>
            <li>Áp dụng <strong>Chuyển dịch trạng thái</strong> cho quy trình ký số học bạ 4 cấp tuần tự: <code>GV bộ môn → GV chủ nhiệm → Hiệu trưởng → Văn thư → Đã ký</code> (<code>BR-04</code>).</li>
            <li>Lập bảng <strong>11 Test Case thực hành chuẩn</strong> cho cả 2 Use Case (bao gồm biên điểm <code>-0.1, 0.0, 0.1, 9.9, 10.0, 10.1</code>, sai kiểu chữ, sổ đã khóa, GV sai phân công môn, luồng ký chuẩn 4 cấp kiểm chứng trạng thái <em>chưa mặc định công bố</em> &amp; nhật ký ký <code>NFR-03</code>, và các ca ký vượt cấp / còn thiếu 1 môn chưa ký).</li>
          </ol>
        `,
        part2A: `
          <p><strong>1. Phân tích Biên (BVA bước <code>0.1</code>) cho <code>UC-03</code> &amp; Chuỗi trạng thái <code>UC-04</code>:</strong></p>
          <ul>
            <li><strong>7 mốc biên điểm số Robustness BVA:</strong> <code>-0.1 (Min-)</code>, <code>0.0 (Min)</code>, <code>0.1 (Min+)</code>, <code>7.5 (Nom)</code>, <code>9.9 (Max-)</code>, <code>10.0 (Max)</code>, <code>10.1 (Max+)</code> + Lớp sai kiểu (<code>"tám"</code>, ký tự đặc biệt).</li>
            <li><strong>Chuỗi trạng thái Học bạ (<code>UC-04 / BR-04</code>):</strong> <code>S0 (Khởi tạo phiên ký)</code> → <em>[Tất cả GVBM các môn đã ký]</em> → <code>S1 (Chờ GVCN ký)</code> → <em>[GVCN ký xác nhận]</em> → <code>S2 (Chờ Hiệu trưởng ký)</code> → <em>[Hiệu trưởng ký]</em> → <code>S3 (Chờ Văn thư đóng dấu)</code> → <em>[Văn thư đóng dấu]</em> → <code>S4 (Đã ký — Chưa công bố)</code>.</li>
          </ul>

          <p><strong>2. Bảng 11 Test Case Thực hành chuẩn cho <code>UC-03</code> &amp; <code>UC-04</code>:</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Mã TC</th><th>Truy vết &amp; Kỹ thuật</th><th>Tiền điều kiện &amp; Dữ liệu kiểm thử (Input)</th><th>Kết quả mong đợi (Expected Output)</th><th>Thực thi</th></tr>
              </thead>
              <tbody>
                <tr><td><code>TC_SS2_01</code></td><td><code>UC-03 / BR-03</code><br/>BVA Biên <code>Min</code> &amp; <code>Max</code></td><td>GV Toán đúng phân công lớp <code>10A1</code>; sổ điểm đang <strong>Mở</strong> → Nhập điểm HS1 = <code>0.0</code>, HS2 = <code>10.0</code>, HS3 = <code>7.5</code> → Xác nhận lưu.</td><td>Lưu thành công cả 3 mức điểm hợp lệ; hiển thị đúng điểm đã lưu và ghi nhận vết người nhập (<code>NFR-03</code>).</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS2_02</code></td><td><code>UC-03 / BR-03</code><br/>BVA Ngoài biên <code>Min-</code></td><td>GV Toán lớp <code>10A1</code>, sổ Mở → Nhập điểm = <code>-0.1</code> → Nhấn Lưu.</td><td>Từ chối lưu, báo lỗi điểm ngoài miền cho phép <code>[0..10]</code>; dữ liệu cũ không đổi.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS2_03</code></td><td><code>UC-03 / BR-03</code><br/>BVA Ngoài biên <code>Max+</code></td><td>GV Toán lớp <code>10A1</code>, sổ Mở → Nhập điểm = <code>10.1</code> (hoặc <code>10.01</code>) → Nhấn Lưu.</td><td>Từ chối lưu, báo lỗi điểm vượt quá thang điểm 10.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS2_04</code></td><td><code>UC-03</code><br/>EP Sai kiểu dữ liệu</td><td>GV Toán nhập chuỗi chữ <code>" chín "</code> hoặc <code>"8,5a"</code> vào ô điểm số.</td><td>Từ chối lưu, báo lỗi sai định dạng kiểu số.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS2_05</code></td><td><code>UC-03 / BR-03</code><br/>State Sổ điểm Khóa</td><td>Sổ điểm học kỳ 1 đã chuyển trạng thái <strong>Đã khóa</strong> (chưa có phê duyệt mở khóa) → GV Toán đúng phân công thử sửa điểm HS1 từ <code>7.0</code> lên <code>8.0</code>.</td><td>Hệ thống <strong>từ chối sửa điểm</strong> (khóa ô nhập trên UI và chặn HTTP 403/400 trên API); điểm vẫn giữ <code>7.0</code>.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS2_06</code></td><td><code>UC-03 / NFR-01</code><br/>RBAC Sai môn/lớp</td><td>GV dạy môn Văn lớp <code>10A1</code> gọi API nhập điểm cho môn Toán lớp <code>10A1</code>.</td><td>Từ chối lưu do giáo viên không được phân công môn Toán trên lớp này.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS2_07</code></td><td><code>UC-04 / BR-04</code><br/>State Luồng chính 4 cấp</td><td>Phiên ký học bạ HS1 sẵn sàng → Lần lượt: (1) Tất cả GVBM ký đủ các môn → (2) GVCN ký → (3) Hiệu trưởng ký → (4) Văn thư đóng dấu.</td><td>Mỗi cấp ký xong mới mở cấp sau; sau khi Văn thư đóng dấu, học bạ chuyển trạng thái <strong><code>Đã ký</code> (chưa tự động công bố)</strong>, lưu đủ 4 bản ghi nhật ký ký số (người ký, timestamp).</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS2_08</code></td><td><code>UC-04 / BR-04</code><br/>Negative (Thiếu 1 môn)</td><td>11/12 môn đã được GVBM ký, riêng môn Lý <strong>chưa ký</strong> → GVCN bấm "Ký xác nhận học bạ".</td><td><strong>Từ chối ký</strong> vì cấp GV bộ môn chưa hoàn tất đủ 100% các môn học của học sinh.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS2_09</code></td><td><code>UC-04 / BR-04</code><br/>Negative Ký vượt cấp</td><td>Tất cả GVBM đã ký xong, nhưng <strong>GVCN chưa ký</strong> → Hiệu trưởng (hoặc Văn thư) bấm ký/đóng dấu học bạ.</td><td><strong>Từ chối ký vượt cấp</strong> theo đúng <code>BR-04</code>, trạng thái học bạ giữ nguyên ở <code>Chờ GVCN ký</code>.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS2_10</code></td><td><code>UC-04 / NFR-01</code><br/>RBAC Thẩm quyền dấu</td><td>Hiệu trưởng đã ký xong → Tài khoản Kế toán (hoặc GVCN) thử gọi API đóng dấu cấp cuối thay cho Văn thư.</td><td>Từ chối 403 Forbidden: chỉ Văn thư đúng cấp được phân công mới có quyền đóng dấu.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS2_11</code></td><td><code>UC-04 / NFR-02</code><br/>Lỗi Dịch vụ ký số ngoài</td><td>Hiệu trưởng bấm ký nhưng Dịch vụ ký số trả mã lỗi chứng thư hết hạn / timeout mạng.</td><td>Không chuyển trạng thái học bạ sang cấp Văn thư, giữ nguyên <code>Chờ Hiệu trưởng ký</code>, ghi log lỗi và báo người dùng thử lại.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
              </tbody>
            </table>
          </div>
        `,
        part3Q: `
          <p><strong>Câu 3 (Phân tích Tình huống Bất ngờ tại Phòng thi — 3.0 điểm):</strong></p>
          <p><strong>Tình huống giảng viên đưa ra:</strong> Để xử lý thực tế phát sinh sai sót điểm sau khi khóa sổ, nhà trường bổ sung quy trình liên thông giữa Module 3 và Module 4:</p>
          <ul>
            <li><strong>Thay đổi 1 (Mở rộng môn Đánh giá Nhận xét):</strong> Ngoài các môn tính điểm thang 10 (chỉ cho phép tối đa <strong>1 chữ số thập phân</strong>, VD <code>8.5</code> hợp lệ nhưng <code>8.25</code> bị từ chối), các môn Thể dục/Nghệ thuật áp dụng thang đánh giá định tính chỉ nhận 2 giá trị <strong><code>Đ</code> (Đạt)</strong> hoặc <strong><code>CĐ</code> (Chưa đạt)</strong>.</li>
            <li><strong>Thay đổi 2 (Đính chính điểm có phê duyệt &amp; Thu hồi chữ ký dây chuyền):</strong> Khi sổ điểm đã khóa và học bạ đang ở bước <code>GVCN đã ký</code> (nhưng <strong>Hiệu trưởng chưa ký</strong>), Ban giám hiệu có thể phê duyệt <em>"Mở khóa đính chính điểm 1 môn"</em> (bắt buộc nhập lý do đính chính). Ngay khi GV bộ môn lưu điểm mới cho môn đó, hệ thống phải <strong>tự động thu hồi (hủy hiệu lực) chữ ký cũ của GVBM môn đó VÀ chữ ký của GVCN</strong> trên học bạ, đưa học bạ quay về chờ ký lại để đảm bảo chữ ký số không bao giờ xác nhận trên dữ liệu đã bị sửa! (Nếu Hiệu trưởng đã ký rồi thì chặn không cho mở khóa theo cách này).</li>
          </ul>
          <p><strong>Yêu cầu:</strong> (a) Phân tích tác động thay đổi lên Module 3, Module 4 và CSDL; (b) Xác định các Test Case ở Câu 2 cần sửa đổi; (c) Thiết kế bộ Test Case bổ sung mới.</p>
        `,
        part3A: `
          <p><strong>a) Phân tích tác động liên module (Module 3 ↔ Module 4):</strong></p>
          <ul>
            <li><strong>Cấu hình danh mục môn &amp; Validation (<code>FR-03</code>):</strong> Bảng <code>subjects</code> cần thuộc tính <code>gradingType IN ('NUMERIC_10', 'PASS_FAIL')</code>. Nếu <code>NUMERIC_10</code>: kiểm tra <code>0.0 &lt;= score &lt;= 10.0</code> và <code>(score * 10) % 1 == 0</code>; nếu <code>PASS_FAIL</code>: chỉ chấp nhận <code>'Đ'</code> hoặc <code>'CĐ'</code>.</li>
            <li><strong>Liên thông trạng thái Học bạ &amp; Sổ điểm (<code>BR-03, BR-04, NFR-03</code>):</strong>
              <ul>
                <li>API phê duyệt mở khóa của BGH phải kiểm tra trạng thái học bạ liên quan: nếu học bạ đã có chữ ký cấp 3 (<code>Hiệu trưởng đã ký</code> hoặc <code>Đã ký</code>) → từ chối mở khóa thường.</li>
                <li>Khi GVBM lưu điểm đính chính: trong cùng 1 DB Transaction phải (1) Lưu điểm mới + ghi bảng <code>score_audit_logs (oldVal, newVal, reason, approvedBy)</code>; (2) Đánh dấu <code>REVOKED</code> cho chữ ký cũ của GVBM môn đó và chữ ký của GVCN trên học bạ; (3) Hạ trạng thái học bạ từ <code>Chờ Hiệu trưởng ký</code> lùi về <code>Chờ GVBM ký lại</code>.</li>
              </ul>
            </li>
          </ul>

          <p><strong>b) Xác định Test Case cũ ở Câu 2 cần sửa đổi:</strong></p>
          <ul>
            <li><span class="tc-status tc-mod">SỬA TC_SS2_01..04</span>: Bổ sung tiền điều kiện môn học thuộc nhóm <code>gradingType = 'NUMERIC_10'</code> (vì với môn Thể dục nhập chữ <code>"Đ"</code> nay là hợp lệ, còn nhập số <code>8.0</code> lại là sai!).</li>
            <li><span class="tc-status tc-mod">SỬA TC_SS2_05</span>: Ghi rõ điều kiện <em>"Sổ đã khóa VÀ chưa có quyết định phê duyệt mở khóa đính chính của BGH"</em>.</li>
          </ul>

          <p><strong>c) Bảng 7 Test Case Bổ sung mới cho Tình huống thay đổi:</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Mã TC mới</th><th>Kỹ thuật</th><th>Tiền điều kiện &amp; Thao tác Input</th><th>Kết quả mong đợi (Expected Output)</th></tr>
              </thead>
              <tbody>
                <tr><td><code>TC_SS2_NEW01</code> <span class="tc-status tc-new">MỚI</span></td><td>EP Số chữ số thập phân (Môn điểm số)</td><td>Môn Toán (<code>NUMERIC_10</code>), sổ Mở → Nhập điểm <code>8.25</code> (2 chữ số thập phân).</td><td>Từ chối lưu, báo lỗi chỉ cho phép làm tròn tối đa 1 chữ số thập phân.</td></tr>
                <tr><td><code>TC_SS2_NEW02</code> <span class="tc-status tc-new">MỚI</span></td><td>EP Hợp lệ &amp; Không hợp lệ (Môn nhận xét)</td><td>Môn Thể dục (<code>PASS_FAIL</code>) → Thử nhập: (a) <code>"Đ"</code>, <code>"CĐ"</code>; (b) nhập số <code>9.0</code> hoặc <code>"TB"</code>.</td><td>(a) Lưu thành công <code>Đ / CĐ</code>; (b) Từ chối <code>9.0</code> và <code>"TB"</code> vì sai miền đánh giá nhận xét.</td></tr>
                <tr><td><code>TC_SS2_NEW03</code> <span class="tc-status tc-new">MỚI</span></td><td>Luồng Mở khóa + Thu hồi chữ ký dây chuyền</td><td>Học bạ đang ở <code>GVCN đã ký</code> (Hiệu trưởng chưa ký) → BGH duyệt mở khóa môn Toán (có nhập lý do) → GV Toán sửa điểm HS1 từ <code>7.0 → 8.5</code> và Lưu.</td><td>Điểm mới <code>8.5</code> được lưu kèm log truy vết; <strong>chữ ký môn Toán và chữ ký GVCN trên học bạ HS1 tự động bị thu hồi</strong>; học bạ lùi về chờ GV Toán rồi GVCN ký lại (chữ ký các GVBM môn Văn, Anh... vẫn giữ nguyên!).</td></tr>
                <tr><td><code>TC_SS2_NEW04</code> <span class="tc-status tc-new">MỚI</span></td><td>Negative (Chặn Hiệu trưởng ký trên bản vừa bị sửa)</td><td>Ngay sau <code>TC_SS2_NEW03</code> (khi GV Toán và GVCN chưa ký lại) → Hiệu trưởng bấm ký học bạ HS1.</td><td>Từ chối ký vì chữ ký cấp trước đã bị thu hồi sau khi đính chính điểm.</td></tr>
                <tr><td><code>TC_SS2_NEW05</code> <span class="tc-status tc-new">MỚI</span></td><td>Negative State (Chặn mở khóa khi Hiệu trưởng đã ký)</td><td>Học bạ HS2 đã ở trạng thái <code>Hiệu trưởng đã ký</code> (hoặc Văn thư đã đóng dấu <code>Đã ký</code>) → BGH bấm phê duyệt mở khóa sửa điểm môn Toán của HS2.</td><td>Hệ thống <strong>từ chối mở khóa đính chính</strong> vì học bạ đã được Hiệu trưởng ký duyệt chính thức.</td></tr>
                <tr><td><code>TC_SS2_NEW06</code> <span class="tc-status tc-new">MỚI</span></td><td>Negative Validation (Mở khóa thiếu lý do)</td><td>BGH phê duyệt mở khóa sổ điểm nhưng bỏ trống ô <em>"Lý do đính chính"</em>.</td><td>Chặn phê duyệt mở khóa, yêu cầu nhập lý do phục vụ kiểm toán truy vết <code>NFR-03</code>.</td></tr>
                <tr><td><code>TC_SS2_NEW07</code> <span class="tc-status tc-new">MỚI</span></td><td>Cô lập phạm vi mở khóa</td><td>BGH chỉ mở khóa đính chính môn Toán cho HS1 → GV Toán thử sửa luôn điểm của HS2 (hoặc GV Lý thử sửa điểm môn Lý của HS1).</td><td>Từ chối sửa: chỉ đúng môn và phạm vi được BGH phê duyệt mở khóa mới được phép chỉnh sửa.</td></tr>
              </tbody>
            </table>
          </div>
        `
      },
      {
        id: "ss-de-3",
        tabLabel: "Đề mẫu SS-03 (Tính học phí & Miễn giảm)",
        title: "ĐỀ THI MẪU SỐ 3 — DỰ ÁN S-SCHOOL (MODULE 5: TÍNH SỐ TIỀN PHẢI THU HỌC PHÍ, MIỄN GIẢM & HOÀN BÙ)",
        owner: "Áp dụng cho: FR-05 • UC-05 • BR-05 • NFR-01, NFR-02 • Dịch vụ FINANCE trên AWS",
        refs: "Công thức gốc: Số phải thu = Tiền gốc − Tiền miễn giảm − Tiền hoàn bù hợp lệ",
        part1Q: `
          <p><strong>Câu 1 (Tiểu luận cá nhân áp vào dự án — 3.0 điểm):</strong></p>
          <ol>
            <li>Tại mục 4.5 của tài liệu SRS S-School, tác giả ghi chú: <em>"Giới hạn tỷ lệ, xử lý số âm và nhiều chính sách đồng thời chưa được đặc tả đầy đủ"</em>, đồng thời <code>BR-05</code> yêu cầu <em>"phân biệt học phí với khoản dịch vụ"</em>. Hãy phân tích <strong>3 rủi ro sai sót tài chính nghiêm trọng</strong> nếu triển khai dịch vụ <code>FINANCE</code> mà không chốt các quy tắc này.</li>
            <li>Giải thích vì sao đối với module tính toán tài chính <code>FR-05</code>, nhóm dự án bắt buộc phải kết hợp cả <strong>Kiểm thử hộp đen</strong> lẫn <strong>Kiểm thử hộp trắng</strong> (Chương 5 &amp; Chương 6)?</li>
          </ol>
        `,
        part1A: `
          <p><strong>1. Ba rủi ro sai sót tài chính nghiêm trọng từ khoảng trống đặc tả <code>FR-05</code>:</strong></p>
          <ul>
            <li><strong>Rủi ro 1 – Áp nhầm % miễn giảm học phí sang cả khoản dịch vụ:</strong> Một học sinh diện chính sách được miễn 100% <em>Học phí</em> (VD: 2.000.000đ), nhưng vẫn ăn bán trú và đi xe đưa đón (<em>Khoản dịch vụ</em>: 1.500.000đ). Nếu code gộp chung tổng tiền gốc rồi nhân miễn giảm 100%, nhà trường bị thất thoát toàn bộ 1.500.000đ tiền dịch vụ (vi phạm vế 2 của <code>BR-05</code>)!</li>
            <li><strong>Rủi ro 2 – Cộng dồn nhiều chính sách vượt quá 100% hoặc ra Số phải thu ÂM:</strong> Học sinh vừa có mã miễn giảm 70%, vừa giảm 50% (cộng dồn thành 120%), hoặc tiền hoàn bù nghỉ học tháng trước (1.000.000đ) lớn hơn số học phí còn lại sau miễn giảm (500.000đ) làm bảng kê ra <strong><code>-500.000đ</code></strong> gây lỗi cổng thanh toán ngân hàng!</li>
            <li><strong>Rủi ro 3 – Sai số làm tròn tiền tệ:</strong> Tính tỷ lệ % miễn giảm (VD giảm 15% của <code>1.333.333đ</code>) bằng kiểu số thực dấu phẩy động <code>float</code> thay vì <code>Decimal/BigInt</code> làm tròn đồng gây lệch tổng đối soát kế toán (giống bài học lỗi làm tròn ở Chương 1).</li>
          </ul>
          <p><strong>2. Vì sao <code>FINANCE (FR-05)</code> bắt buộc cần cả Hộp đen lẫn Hộp trắng:</strong></p>
          <ul>
            <li><strong>Kiểm thử hộp đen (EP, BVA, Decision Table):</strong> Đảm bảo phần mềm đáp ứng đúng các quy tắc nghiệp vụ kế toán từ góc nhìn đầu vào – đầu ra và phát hiện các yêu cầu bị bỏ sót trong đặc tả.</li>
            <li><strong>Kiểm thử hộp trắng (CFG, Phủ nhánh, Luồng dữ liệu):</strong> Kiểm tra trực tiếp thuật toán bên trong hàm tính tiền của dịch vụ <code>FINANCE</code> để đảm bảo 100% các nhánh điều kiện rẽ nhánh, thứ tự ưu tiên phép trừ/nhân, ép kiểu làm tròn tiền tệ và các nhánh xử lý ngoại lệ chia 0 / tràn số đều được thực thi và không có logic ngầm sai sót.</li>
          </ul>
        `,
        part2Q: `
          <p><strong>Câu 2 (Thực hành Thiết kế &amp; Thực hiện Kiểm thử Hộp trắng + Hộp đen trên <code>UC-05</code> — 4.0 điểm):</strong></p>
          <p>Xét đoạn mã giả chuẩn hóa của hàm tính bảng kê dự kiến trong dịch vụ <code>FINANCE</code> cho 1 học sinh:</p>
<pre><code>(1) FUNCTION tinhPhaiThu(hocPhiGoc, phiDichVu, tyLeMienGiam, tienHoanBu):
(2)   IF (hocPhiGoc &lt; 0 OR phiDichVu &lt; 0 OR tyLeMienGiam &lt; 0 OR tyLeMienGiam &gt; 100 OR tienHoanBu &lt; 0) THEN
(3)       RETURN "INVALID_INPUT"
      ENDIF
(4)   tienGiam = hocPhiGoc * tyLeMienGiam / 100   // Chỉ giảm trên Học phí gốc (BR-05)
(5)   tongTamTinh = (hocPhiGoc - tienGiam) + phiDichVu - tienHoanBu
(6)   IF (tongTamTinh &lt; 0) THEN
(7)       RETURN "NEED_REVIEW_NEGATIVE"
      ELSE
(8)       RETURN tongTamTinh
      ENDIF</code></pre>
          <ol>
            <li>Vẽ/mô tả đồ thị luồng điều khiển (xét theo mức câu lệnh quyết định <code>IF</code>), tính <code>V(G)</code> và xác định các đường thi hành độc lập.</li>
            <li>Kết hợp Hộp trắng và Hộp đen (EP + BVA), thiết kế bảng <strong>10 Test Case chuẩn</strong> cho chức năng <code>UC-05 – Tính số tiền phải thu</code> (kiểm tra tách biệt học phí vs dịch vụ, các biên tỷ lệ miễn giảm <code>0%, 100%, -1%, 101%</code>, hoàn bù bằng/vượt tổng tạm tính, phân quyền Kế toán và hậu điều kiện <em>bảng kê dự kiến chưa phát hành hóa đơn</em>).</li>
          </ol>
        `,
        part2A: `
          <p><strong>1. Phân tích Hộp trắng hàm <code>tinhPhaiThu</code>:</strong></p>
          <ul>
            <li><strong>Ở mức quyết định tổng (Branch Coverage trên 2 lệnh <code>IF</code> ở dòng 2 và dòng 6):</strong> Đồ thị có <code>N = 7</code> nút (1, 2, 3, 4-5, 6, 7, 8 + nút kết thúc hội tụ = 8 nút, 9 cung), <code>P = 2</code> nút quyết định → <code>V(G) = P + 1 = 3</code> đường cơ sở mức quyết định:
              <ol>
                <li><code>Path 1: (1) → (2: True) → (3: INVALID_INPUT)</code></li>
                <li><code>Path 2: (1) → (2: False) → (4,5) → (6: True) → (7: NEED_REVIEW_NEGATIVE)</code></li>
                <li><code>Path 3: (1) → (2: False) → (4,5) → (6: False) → (8: tongTamTinh ≥ 0)</code></li>
              </ol>
              <em>(Lưu ý nâng cao Phủ cấp 4: vì dòng (2) có 5 điều kiện con nối bằng <code>OR</code>, nếu tách thành 5 nút nhị phân để kiểm tra short-circuit từng biến âm/vượt 100% thì <code>V(G) = 6 + 1 = 7</code> đường độc lập — toàn bộ 7 đường này đều được bao phủ trọn vẹn trong bảng 10 Test Case dưới đây!).</em>
            </li>
          </ul>

          <p><strong>2. Bảng 10 Test Case Thực hành chuẩn cho <code>UC-05 (FR-05 / BR-05)</code>:</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Mã TC</th><th>Kỹ thuật &amp; Đường chạy</th><th>Dữ liệu Input <code>(HọcPhí, DịchVụ, %Giảm, HoànBù)</code></th><th>Kết quả mong đợi (Expected Output)</th><th>Thực thi</th></tr>
              </thead>
              <tbody>
                <tr><td><code>TC_SS3_01</code></td><td>Luồng chính + <code>BR-05</code> (Tách HP &amp; Dịch vụ) • Path 3</td><td>Kế toán chọn kỳ thu T12: <code>(2.000.000, 1.000.000, 50%, 200.000)</code></td><td>Giảm 50% chỉ trên HP = <code>1.000.000</code>; Phải thu = <code>(2tr - 1tr) + 1tr - 200k = 1.800.000đ</code>. Hiện bảng kê dự kiến, <strong>chưa phát hành hóa đơn</strong>.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS3_02</code></td><td>BVA Biên dưới <code>0%</code> &amp; Không hoàn bù • Path 3</td><td><code>(2.000.000, 500.000, 0%, 0)</code></td><td>Miễn giảm = 0đ; Số phải thu = <code>2.500.000đ</code>.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS3_03</code></td><td>BVA Biên trên <code>100%</code> miễn HP • Path 3</td><td><code>(2.000.000, 800.000, 100%, 0)</code></td><td>Học phí còn 0đ, nhưng <strong>khoản dịch vụ vẫn thu đủ <code>800.000đ</code></strong> → Tổng phải thu = <code>800.000đ</code>.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS3_04</code></td><td>BVA Biên kết quả đúng bằng <code>0đ</code> • Path 3</td><td><code>(2.000.000, 500.000, 100%, 500.000)</code></td><td><code>tongTamTinh = 0 + 500k - 500k = 0đ</code> (nhánh 6 False) → Bảng kê dự kiến hợp lệ <code>0đ</code>.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS3_05</code></td><td>BVA Kết quả âm <code>-1đ</code> • Path 2 (<code>UC-05</code> Ngoại lệ)</td><td><code>(2.000.000, 500.000, 100%, 500.001)</code></td><td><code>tongTamTinh = -1đ &lt; 0</code> (nhánh 6 True) → Không xác nhận bảng kê, cảnh báo yêu cầu kế toán rà soát khoản hoàn bù.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS3_06</code></td><td>BVA Tỷ lệ giảm <code>Min- (-1%)</code> • Path 1</td><td><code>(2.000.000, 500.000, -1%, 0)</code></td><td>Từ chối xác nhận bảng kê (<code>INVALID_INPUT</code>), báo lỗi chính sách miễn giảm không hợp lệ.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS3_07</code></td><td>BVA Tỷ lệ giảm <code>Max+ (101%)</code> • Path 1</td><td><code>(2.000.000, 500.000, 101%, 0)</code></td><td>Từ chối xác nhận bảng kê (<code>INVALID_INPUT</code>), báo lỗi tỷ lệ miễn giảm vượt quá 100%.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS3_08</code></td><td>Subcondition Coverage (Tiền gốc / Hoàn bù âm)</td><td>Thử lần lượt: <code>hocPhiGoc = -1000</code> hoặc <code>tienHoanBu = -50000</code></td><td>Từ chối dữ liệu đầu vào âm (<code>INVALID_INPUT</code>), không sinh bảng kê sai.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS3_09</code></td><td>Negative Business Rule (Khoản hoàn bù chưa duyệt)</td><td>HS có khoản đề xuất hoàn bù tiền ăn <code>300.000đ</code> đang ở trạng thái <code>Chưa phê duyệt</code>.</td><td>Hệ thống chỉ trừ khoản hoàn bù <strong>hợp lệ đã duyệt</strong> (hoàn bù áp dụng = <code>0đ</code>).</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
                <tr><td><code>TC_SS3_10</code></td><td><code>NFR-01</code> RBAC Phân quyền</td><td>Đăng nhập tài khoản Giáo viên chủ nhiệm (hoặc Văn thư) truy cập API tính bảng kê thu phí của <code>FINANCE</code>.</td><td>Từ chối truy cập 403 Forbidden: chỉ vai trò Kế toán đúng trường mới có quyền thao tác.</td><td><span class="tc-status tc-pass">PASS</span></td></tr>
              </tbody>
            </table>
          </div>
        `,
        part3Q: `
          <p><strong>Câu 3 (Phân tích Tình huống Bất ngờ tại Phòng thi — 3.0 điểm):</strong></p>
          <p><strong>Tình huống giảng viên đưa ra:</strong> Ban tài chính nhà trường chốt quy tắc mới cho <code>FR-05 / BR-05</code> để giải quyết triệt để bài toán nhiều chính sách và hoàn bù dư:</p>
          <ul>
            <li><strong>Thay đổi 1 (Không cộng dồn — Chọn mức cao nhất):</strong> Một học sinh có thể thuộc diện nhiều chính sách miễn giảm học phí cùng lúc (danh sách mảng <code>dsChinhSach[]</code>), nhưng hệ thống <strong>KHÔNG cộng dồn</strong> mà tự động chọn <strong>1 chính sách hợp lệ có tỷ lệ % giảm cao nhất</strong> để áp dụng (và ghi rõ mã chính sách được chọn lên bảng kê).</li>
            <li><strong>Thay đổi 2 (Ví bảo lưu kỳ sau khi Hoàn bù lớn hơn tổng phí):</strong> Nếu khoản <code>tienHoanBu</code> lớn hơn tổng tiền sau miễn giảm làm <code>tongTamTinh &lt; 0</code>, hệ thống <strong>KHÔNG báo lỗi chặn bảng kê nữa</strong>, mà chốt <code>Số phải thu kỳ này = 0 đồng</code> và tự động ghi phần chênh lệch dương <code>soDuBaoLuu = |tongTamTinh|</code> chuyển sang kỳ thu tháng kế tiếp!</li>
          </ul>
          <p><strong>Yêu cầu:</strong> (a) Viết lại công thức/mã giả cập nhật cho hàm <code>tinhPhaiThu</code> và tính lại <code>V(G)</code>; (b) Chỉ định chính xác Test Case nào ở Câu 2 phải sửa đổi; (c) Thiết kế bộ Test Case bổ sung mới (bao gồm cả kiểm thử vòng lặp tìm <code>max</code> chính sách).</p>
        `,
        part3A: `
          <p><strong>a) Cập nhật Mã giả Thuật toán &amp; Thiết kế bảng kê <code>FINANCE</code>:</strong></p>
<pre><code>(1) FUNCTION tinhPhaiThuMoi(hocPhiGoc, phiDichVu, dsTyLeMienGiam[], tienHoanBu):
(2)   IF (hocPhiGoc &lt; 0 OR phiDichVu &lt; 0 OR tienHoanBu &lt; 0) RETURN "INVALID_INPUT"
(3)   maxTyLe = 0
(4)   FOR EACH tyLe IN dsTyLeMienGiam:
(5)       IF (tyLe &lt; 0 OR tyLe &gt; 100) RETURN "INVALID_POLICY"
(6)       IF (tyLe &gt; maxTyLe) THEN maxTyLe = tyLe ENDIF
      ENDFOR
(7)   tienGiam = hocPhiGoc * maxTyLe / 100
(8)   tongTamTinh = (hocPhiGoc - tienGiam) + phiDichVu - tienHoanBu
(9)   IF (tongTamTinh &lt; 0) THEN
(10)      RETURN { phaiThu: 0, soDuBaoLuu: -tongTamTinh }
      ELSE
(11)      RETURN { phaiThu: tongTamTinh, soDuBaoLuu: 0 }
      ENDIF</code></pre>
          <p>→ Bảng kê dự kiến bổ sung thêm 2 trường đầu ra: <code>maChinhSachApDung</code> và <code>soDuBaoLuuKySau</code>. Cấu trúc điều khiển mới có thêm vòng lặp <code>FOR</code> (nút 4) và 2 lệnh <code>IF</code> bên trong (nút 5, 6), nâng độ phức tạp chu trình mức quyết định lên <code>V(G) = 5 + 1 = 6</code> đường độc lập (cần áp dụng thêm <strong>Kiểm thử vòng lặp đơn Chương 6</strong>: mảng rỗng 0 chính sách, 1 chính sách, 2..k chính sách!).</p>

          <p><strong>b) Xác định chính xác Test Case cũ ở Câu 2 phải sửa đổi:</strong></p>
          <ul>
            <li><span class="tc-status tc-mod">SỬA TRỰC TIẾP TC_SS3_05</span>:
              <ul>
                <li><strong>Trước khi đổi:</strong> Input <code>(2.000.000, 500.000, [100%], 500.001)</code> → <em>Không xác nhận bảng kê, báo lỗi <code>NEED_REVIEW_NEGATIVE</code></em>.</li>
                <li><strong>Sau khi đổi:</strong> Cùng Input đó → <strong>Xác nhận tạo bảng kê dự kiến hợp lệ với <code>Số phải thu = 0đ</code> và <code>Số dư bảo lưu chuyển kỳ sau = 1đ</code>!</strong></li>
              </ul>
            </li>
            <li><span class="tc-status tc-mod">CẬP NHẬT CẤU TRÚC INPUT/OUTPUT TC_SS3_01..04</span>: Chuyển tham số đơn <code>tyLeMienGiam</code> thành mảng 1 phần tử <code>[50%]</code> (hoặc mảng rỗng <code>[]</code> cho <code>TC_SS3_02</code>) và kiểm tra thêm trường <code>soDuBaoLuu = 0đ</code> trên bảng kê.</li>
          </ul>

          <p><strong>c) Bảng 6 Test Case Bổ sung mới (Loop Testing + Quy tắc chọn Max + Ví bảo lưu):</strong></p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Mã TC mới</th><th>Kỹ thuật</th><th>Dữ liệu Input <code>(HP, DV, dsChinhSach[], HoànBù)</code></th><th>Kết quả mong đợi (Expected Output)</th></tr>
              </thead>
              <tbody>
                <tr><td><code>TC_SS3_NEW01</code> <span class="tc-status tc-new">MỚI</span></td><td>Loop Testing (0 lần lặp — Không có chính sách)</td><td><code>(2.000.000, 500.000, [], 0)</code></td><td>Vòng lặp chạy 0 lần, <code>maxTyLe = 0%</code> → <code>phaiThu = 2.500.000đ</code>, <code>soDuBaoLuu = 0đ</code>.</td></tr>
                <tr><td><code>TC_SS3_NEW02</code> <span class="tc-status tc-new">MỚI</span></td><td>Loop Testing (Nhiều chính sách — Không cộng dồn)</td><td>HS có 3 chính sách: Con TB <code>50%</code>, Anh chị em <code>10%</code>, Học bổng <code>70%</code> → <code>(2.000.000, 600.000, [50%, 10%, 70%], 100.000)</code></td><td>Chỉ chọn mức cao nhất <strong><code>70%</code></strong> (giảm <code>1.400.000đ</code>, không cộng dồn 130%!); <code>phaiThu = (2tr - 1.4tr) + 600k - 100k = 1.100.000đ</code>; <code>soDuBaoLuu = 0đ</code>.</td></tr>
                <tr><td><code>TC_SS3_NEW03</code> <span class="tc-status tc-new">MỚI</span></td><td>Tie-breaking (2 chính sách cùng đạt Max bằng nhau)</td><td>HS có 2 chính sách cùng giảm <code>50%</code> (<code>CS_A: 50%, CS_B: 50%</code>) trên HP <code>2.000.000đ</code>.</td><td>Chỉ áp dụng giảm 1 lần <code>50%</code> (= <code>1.000.000đ</code>), hiển thị mã chính sách ưu tiên đầu tiên <code>CS_A</code>.</td></tr>
                <tr><td><code>TC_SS3_NEW04</code> <span class="tc-status tc-new">MỚI</span></td><td>Negative trong mảng (1 phần tử chính sách lỗi)</td><td><code>(2.000.000, 500.000, [20%, 110%, 50%], 0)</code></td><td>Phát hiện phần tử <code>110% &gt; 100%</code> trong vòng lặp, từ chối bảng kê (<code>INVALID_POLICY</code>) yêu cầu rà soát cấu hình chính sách.</td></tr>
                <tr><td><code>TC_SS3_NEW05</code> <span class="tc-status tc-new">MỚI</span></td><td>Ví bảo lưu thực tế (Hoàn bù vượt tổng phí)</td><td>HS nghỉ ốm dài ngày kỳ trước được hoàn bù <code>1.200.000đ</code> → <code>(2.000.000, 300.000, [70%], 1.200.000)</code></td><td>Tổng trước hoàn bù = <code>600k + 300k = 900.000đ</code>; Trừ hoàn bù <code>1.200.000đ</code> dư <code>300.000đ</code> → Chốt <strong><code>phaiThu = 0đ</code>, <code>soDuBaoLuu = 300.000đ</code></strong>.</td></tr>
                <tr><td><code>TC_SS3_NEW06</code> <span class="tc-status tc-new">MỚI</span></td><td>Kiểm thử nối tầng sang Kỳ thu kế tiếp</td><td>Sang kỳ thu tháng sau của HS ở <code>TC_SS3_NEW05</code>, kiểm tra nguồn hoàn bù tự động nạp vào.</td><td>Khoản <code>soDuBaoLuu = 300.000đ</code> kỳ trước được nạp đúng làm khoản giảm trừ hợp lệ của kỳ sau và không bị trừ trùng 2 lần.</td></tr>
              </tbody>
            </table>
          </div>
        `
      }
    ]
  }
};

/* ==================== STATE & INITIALIZATION ==================== */
let currentViewId = "tong-quan";
let currentProjectKey = "meetingmind";
let currentSubTab = "dossier"; // 'dossier' or exam.id
let completedViews = new Set();

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initProgress();
  initNavigation();
  initChapterFilters();
  initCalculators();
  renderProjectSection();
  initGlobalSearch();

  // Check URL hash on load
  const hash = window.location.hash.replace("#", "");
  if (hash && document.getElementById(hash)) {
    navigateTo(hash, false);
  }
});

/* ==================== NAVIGATION & PROGRESS ==================== */
function navigateTo(targetId, updateHash = true) {
  const targetSection = document.getElementById(targetId);
  if (!targetSection) return;

  currentViewId = targetId;

  document.querySelectorAll(".page-view").forEach((el) => {
    el.classList.toggle("active", el.id === targetId);
  });

  document.querySelectorAll(".nav-link").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.target === targetId);
  });

  if (updateHash) {
    history.replaceState(null, "", `#${targetId}`);
  }

  updateMarkDoneButton();
  closeMobileSidebar();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function initNavigation() {
  document.querySelectorAll(".nav-link").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigateTo(btn.dataset.target);
    });
  });

  const menuToggle = document.getElementById("menuToggle");
  const backdrop = document.getElementById("sidebarBackdrop");
  menuToggle.addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
    backdrop.classList.toggle("open");
  });
  backdrop.addEventListener("click", closeMobileSidebar);

  document.getElementById("printBtn").addEventListener("click", () => {
    window.print();
  });
}

function closeMobileSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarBackdrop").classList.remove("open");
}

function initProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem("sqa_completed_views") || "[]");
    completedViews = new Set(saved);
  } catch (e) {
    completedViews = new Set();
  }

  document.getElementById("markDoneBtn").addEventListener("click", () => {
    if (completedViews.has(currentViewId)) {
      completedViews.delete(currentViewId);
    } else {
      completedViews.add(currentViewId);
    }
    try {
      localStorage.setItem("sqa_completed_views", JSON.stringify([...completedViews]));
    } catch (e) {}
    refreshProgressUI();
    updateMarkDoneButton();
  });

  refreshProgressUI();
  updateMarkDoneButton();
}

function refreshProgressUI() {
  const total = 10;
  const count = completedViews.size;
  const pct = Math.min(100, Math.round((count / total) * 100));
  document.getElementById("progressText").textContent = `${count} / ${total} mục`;
  document.getElementById("progressFill").style.width = `${pct}%`;

  document.querySelectorAll(".nav-check").forEach((chk) => {
    chk.classList.toggle("done", completedViews.has(chk.dataset.check));
  });
}

function updateMarkDoneButton() {
  const btn = document.getElementById("markDoneBtn");
  if (completedViews.has(currentViewId)) {
    btn.textContent = "✅ Đã hoàn thành mục này";
    btn.style.borderColor = "var(--accent-emerald)";
    btn.style.color = "var(--accent-emerald)";
  } else {
    btn.textContent = "✓ Đánh dấu đã học";
    btn.style.borderColor = "";
    btn.style.color = "";
  }
}

/* ==================== DARK / LIGHT THEME ==================== */
function initTheme() {
  const savedTheme = localStorage.getItem("sqa_theme") || "light";
  applyTheme(savedTheme);

  document.getElementById("themeToggle").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    const next = cur === "light" ? "dark" : "light";
    applyTheme(next);
    try {
      localStorage.setItem("sqa_theme", next);
    } catch (e) {}
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const btn = document.getElementById("themeToggle");
  if (btn) {
    btn.textContent = theme === "dark" ? "☀️ Sáng" : "🌙 Tối";
  }
}

/* ==================== CHAPTER CATEGORY FILTERS & ACCORDIONS ==================== */
function initChapterFilters() {
  document.querySelectorAll(".content-filter-bar").forEach((bar) => {
    const section = bar.closest(".page-view");
    bar.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        bar.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        const filter = chip.dataset.filter;
        section.querySelectorAll(".section-card[data-cat]").forEach((card) => {
          if (filter === "all" || card.dataset.cat === filter) {
            card.style.display = "";
          } else {
            card.style.display = "none";
          }
        });
      });
    });
  });
}

function toggleSolution(btn) {
  const wrapper = btn.closest(".solution-toggle");
  if (wrapper) {
    wrapper.classList.toggle("open");
  }
}

/* ==================== INTERACTIVE BVA & CFG CALCULATORS ==================== */
function initCalculators() {
  const btnBva = document.getElementById("btnCalcBva");
  const btnCfg = document.getElementById("btnCalcCfg");

  const runBva = () => {
    const min = parseFloat(document.getElementById("bvaMin").value);
    const max = parseFloat(document.getElementById("bvaMax").value);
    const step = parseFloat(document.getElementById("bvaStep").value) || 1;
    const n = Math.max(1, Math.min(8, parseInt(document.getElementById("bvaVars").value, 10) || 1));
    const out = document.getElementById("bvaOutput");

    if (isNaN(min) || isNaN(max) || min >= max || step <= 0) {
      out.innerHTML = `<span style="color:var(--accent-rose);font-weight:700;">Vui lòng nhập Min &lt; Max và Step &gt; 0 hợp lệ.</span>`;
      return;
    }

    const fmt = (v) => Number(v.toFixed(4));
    const minMinus = fmt(min - step);
    const minPlus = fmt(min + step);
    const nom = fmt(step === 1 && Number.isInteger(min) && Number.isInteger(max) ? Math.floor((min + max) / 2) : (min + max) / 2);
    const maxMinus = fmt(max - step);
    const maxPlus = fmt(max + step);

    out.innerHTML = `
      <div style="font-size:0.86rem;">
        <p style="margin-bottom:0.4rem;"><strong>5 mốc Standard BVA (Hợp lệ):</strong> <code>Min = ${min}</code>, <code>Min+ = ${minPlus}</code>, <code>Nom = ${nom}</code>, <code>Max- = ${maxMinus}</code>, <code>Max = ${max}</code></p>
        <p style="margin-bottom:0.55rem;"><strong>2 mốc biên lỗi Robustness (Không hợp lệ):</strong> <code>Min- = ${minMinus}</code>, <code>Max+ = ${maxPlus}</code></p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.4rem;font-size:0.82rem;">
          <div>• Standard (<code>4n+1</code>): <strong>${4 * n + 1} TC</strong></div>
          <div>• Robustness (<code>6n+1</code>): <strong>${6 * n + 1} TC</strong></div>
          <div>• Worst-case (<code>5^n</code>): <strong>${Math.pow(5, n)} TC</strong></div>
          <div>• Robust Worst (<code>7^n</code>): <strong>${Math.pow(7, n)} TC</strong></div>
        </div>
      </div>
    `;
  };

  const runCfg = () => {
    const E = parseInt(document.getElementById("cfgEdges").value, 10);
    const N = parseInt(document.getElementById("cfgNodes").value, 10);
    const P = parseInt(document.getElementById("cfgPredicates").value, 10);
    const out = document.getElementById("cfgOutput");

    if (isNaN(E) || isNaN(N) || isNaN(P) || N <= 0 || E <= 0 || P < 0) {
      out.innerHTML = `<span style="color:var(--accent-rose);font-weight:700;">Vui lòng nhập E, N, P nguyên không âm hợp lệ.</span>`;
      return;
    }

    const vg1 = E - N + 2;
    const vg2 = P + 1;
    const match = vg1 === vg2;

    out.innerHTML = `
      <div style="font-size:0.86rem;">
        <p style="margin-bottom:0.35rem;">• Công thức 1: <code>V(G) = E - N + 2 = ${E} - ${N} + 2 = </code> <strong>${vg1}</strong></p>
        <p style="margin-bottom:0.45rem;">• Công thức 2: <code>V(G) = P + 1 = ${P} + 1 = </code> <strong>${vg2}</strong></p>
        ${
          match
            ? `<p style="color:var(--accent-emerald);font-weight:700;margin-bottom:0.25rem;">✅ KHỚP CHÍNH XÁC! Cần tìm đúng <strong>${vg1} đường thi hành tuyến tính độc lập cơ bản</strong>.</p>`
            : `<p style="color:var(--accent-rose);font-weight:700;margin-bottom:0.25rem;">⚠️ CHƯA KHỚP (${vg1} ≠ ${vg2})! Kiểm tra lại xem bạn có quên vẽ nút hội tụ ENDIF, đếm sót mũi tên, hay chưa tách điều kiện ghép (AND/OR) thành 2 nút nhị phân không.</p>`
        }
        ${vg2 > 10 ? `<p style="color:var(--accent-amber);font-weight:600;margin-bottom:0;">⚠️ Lưu ý Slide 335: V(G) &gt; 10 → Module quá phức tạp, nên chia thành các module nhỏ hơn!</p>` : ""}
      </div>
    `;
  };

  btnBva.addEventListener("click", runBva);
  btnCfg.addEventListener("click", runCfg);
  runBva();
  runCfg();
}

/* ==================== SAMPLE EXAM PORTAL RENDERER ==================== */
function switchProject(projectKey) {
  if (!PROJECT_DATA[projectKey]) return;
  currentProjectKey = projectKey;
  currentSubTab = "dossier";

  document.getElementById("btnProjMeetingMind").classList.toggle("active", projectKey === "meetingmind");
  document.getElementById("btnProjSSchool").classList.toggle("active", projectKey === "sschool");

  renderProjectSection();
}

function switchSubTab(tabId) {
  currentSubTab = tabId;
  renderProjectSection();
}

function renderProjectSection() {
  const proj = PROJECT_DATA[currentProjectKey];
  const container = document.getElementById("projectExamContainer");
  if (!proj || !container) return;

  const tabsHtml = `
    <div class="sub-tabs" role="tablist">
      <button class="sub-tab-btn ${currentSubTab === "dossier" ? "active" : ""}" onclick="switchSubTab('dossier')">
        📋 Hồ sơ Tra cứu nhanh Dự án
      </button>
      ${proj.exams
        .map(
          (ex) => `
        <button class="sub-tab-btn ${currentSubTab === ex.id ? "active" : ""}" onclick="switchSubTab('${ex.id}')">
          📝 ${ex.tabLabel}
        </button>
      `
        )
        .join("")}
      <button class="sub-tab-btn ${currentSubTab === "all-exams" ? "active" : ""}" onclick="switchSubTab('all-exams')">
        📚 Xem toàn bộ 3 Đề cùng lúc
      </button>
    </div>
  `;

  let bodyHtml = "";
  if (currentSubTab === "dossier") {
    bodyHtml = `
      ${proj.overviewHtml}
      <div class="callout amber">
        <div class="callout-title">👉 Chọn ngay các Tab Đề mẫu phía trên để luyện trọn vẹn 3 Phần (Tiểu luận + Thực hành Test Case + Tình huống thay đổi bất ngờ) kèm đáp án chi tiết!</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.5rem;">
          ${proj.exams
            .map(
              (ex) => `<button class="btn-action btn-primary" onclick="switchSubTab('${ex.id}')">Mở ${ex.tabLabel} →</button>`
            )
            .join("")}
        </div>
      </div>
    `;
  } else if (currentSubTab === "all-exams") {
    bodyHtml = proj.overviewHtml + proj.exams.map((ex) => renderSingleExamCard(ex)).join("");
  } else {
    const found = proj.exams.find((e) => e.id === currentSubTab) || proj.exams[0];
    bodyHtml = renderSingleExamCard(found);
  }

  container.innerHTML = tabsHtml + bodyHtml;
}

function renderSingleExamCard(exam) {
  return `
    <article class="exam-paper" id="${exam.id}">
      <div class="exam-paper-header">
        <div>
          <span class="badge badge-exam" style="margin-bottom:0.45rem;">Đề thi cá nhân tại phòng thi • Thời gian: 90 phút</span>
          <h3 style="font-size:1.22rem;font-weight:800;color:var(--text-primary);margin-bottom:0.3rem;">${exam.title}</h3>
          <p style="font-size:0.86rem;color:var(--brand-primary);font-weight:600;margin-bottom:0.15rem;">👤 ${exam.owner}</p>
          <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:0;">🔗 ${exam.refs}</p>
        </div>
        <button class="btn-action" onclick="expandAllInExam('${exam.id}')">📖 Mở / Đóng toàn bộ lời giải</button>
      </div>

      <!-- PHẦN I: TIỂU LUẬN -->
      <div class="exam-part">
        <div class="exam-part-title">📘 PHẦN I — TIỂU LUẬN CÁ NHÂN ÁP DỤNG LÝ THUYẾT VÀO DỰ ÁN</div>
        ${exam.part1Q}
        <div class="solution-toggle open">
          <button class="solution-btn" onclick="toggleSolution(this)">
            <span>✅ Xem Bài giải mẫu Phần I (Lý thuyết &amp; Rà soát chất lượng dự án)</span>
            <span>▼</span>
          </button>
          <div class="solution-body">${exam.part1A}</div>
        </div>
      </div>

      <!-- PHẦN II: THỰC HÀNH KIỂM THỬ -->
      <div class="exam-part">
        <div class="exam-part-title">🧪 PHẦN II — THỰC HÀNH THIẾT KẾ &amp; THỰC HIỆN KIỂM THỬ TRÊN DỰ ÁN</div>
        ${exam.part2Q}
        <div class="solution-toggle open">
          <button class="solution-btn" onclick="toggleSolution(this)">
            <span>✅ Xem Bài giải mẫu Phần II (Phân tích kỹ thuật &amp; Bảng Test Case chi tiết)</span>
            <span>▼</span>
          </button>
          <div class="solution-body">${exam.part2A}</div>
        </div>
      </div>

      <!-- PHẦN III: TÌNH HUỐNG BẤT NGỜ -->
      <div class="exam-part">
        <div class="exam-part-title">⚡ PHẦN III — PHÂN TÍCH TÌNH HUỐNG BẤT NGỜ (YÊU CẦU THAY ĐỔI TẠI PHÒNG THI)</div>
        ${exam.part3Q}
        <div class="solution-toggle open">
          <button class="solution-btn" onclick="toggleSolution(this)">
            <span>✅ Xem Bài giải mẫu Phần III (Sửa thiết kế, Test Case cần sửa &amp; Test Case bổ sung)</span>
            <span>▼</span>
          </button>
          <div class="solution-body">${exam.part3A}</div>
        </div>
      </div>
    </article>
  `;
}

function expandAllInExam(examId) {
  const card = document.getElementById(examId);
  if (!card) return;
  const toggles = card.querySelectorAll(".solution-toggle");
  const anyClosed = Array.from(toggles).some((t) => !t.classList.contains("open"));
  toggles.forEach((t) => t.classList.toggle("open", anyClosed));
}

/* ==================== GLOBAL INSTANT SEARCH (CTRL+K) ==================== */
function initGlobalSearch() {
  const input = document.getElementById("globalSearch");
  const panel = document.getElementById("searchResultsPanel");

  // Build search index across all static views + all project exams
  const searchIndex = [];

  document.querySelectorAll(".page-view").forEach((view) => {
    if (view.id === "de-thi-mau") return;
    const catName = view.dataset.title || view.id;
    view.querySelectorAll(".section-card").forEach((card) => {
      const h3 = card.querySelector("h3");
      const title = h3 ? h3.textContent.trim() : catName;
      const text = card.textContent.replace(/\s+/g, " ").trim();
      searchIndex.push({
        category: catName,
        title,
        text,
        action: () => navigateTo(view.id)
      });
    });
  });

  Object.entries(PROJECT_DATA).forEach(([projKey, proj]) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = proj.overviewHtml;
    searchIndex.push({
      category: "Đề thi mẫu • Hồ sơ dự án",
      title: proj.name,
      text: tmp.textContent.replace(/\s+/g, " ").trim(),
      action: () => {
        navigateTo("de-thi-mau");
        switchProject(projKey);
      }
    });

    proj.exams.forEach((ex) => {
      tmp.innerHTML = ex.part1Q + " " + ex.part1A + " " + ex.part2Q + " " + ex.part2A + " " + ex.part3Q + " " + ex.part3A;
      searchIndex.push({
        category: `Đề thi mẫu • ${projKey === "meetingmind" ? "MeetingMind" : "S-School"}`,
        title: ex.title,
        text: `${ex.owner} ${ex.refs} ${tmp.textContent.replace(/\s+/g, " ").trim()}`,
        action: () => {
          navigateTo("de-thi-mau");
          currentProjectKey = projKey;
          document.getElementById("btnProjMeetingMind").classList.toggle("active", projKey === "meetingmind");
          document.getElementById("btnProjSSchool").classList.toggle("active", projKey === "sschool");
          switchSubTab(ex.id);
        }
      });
    });
  });

  const performSearch = (q) => {
    const query = q.trim().toLowerCase();
    if (query.length < 2) {
      panel.classList.remove("open");
      panel.innerHTML = "";
      return;
    }

    const matches = [];
    for (const item of searchIndex) {
      const hay = (item.title + " " + item.text).toLowerCase();
      const idx = hay.indexOf(query);
      if (idx !== -1) {
        const rawText = item.text;
        const posInText = rawText.toLowerCase().indexOf(query);
        let snippet = "";
        if (posInText !== -1) {
          const start = Math.max(0, posInText - 55);
          const end = Math.min(rawText.length, posInText + 110);
          snippet = (start > 0 ? "..." : "") + rawText.slice(start, end) + (end < rawText.length ? "..." : "");
        } else {
          snippet = rawText.slice(0, 140) + "...";
        }
        matches.push({ item, snippet, titleMatch: item.title.toLowerCase().includes(query) });
      }
    }

    matches.sort((a, b) => Number(b.titleMatch) - Number(a.titleMatch));
    const top = matches.slice(0, 10);

    if (top.length === 0) {
      panel.innerHTML = `<div style="padding:0.85rem;color:var(--text-muted);font-size:0.88rem;">Không tìm thấy kết quả cho "<strong>${escapeHtml(q)}</strong>".</div>`;
      panel.classList.add("open");
      return;
    }

    panel.innerHTML = top
      .map(
        (m, i) => `
      <button class="search-result-item" data-idx="${i}">
        <div class="sr-cat">${escapeHtml(m.item.category)}</div>
        <div class="sr-title">${escapeHtml(m.item.title)}</div>
        <div class="sr-snippet">${escapeHtml(m.snippet)}</div>
      </button>
    `
      )
      .join("");

    panel.querySelectorAll(".search-result-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = top[parseInt(btn.dataset.idx, 10)];
        panel.classList.remove("open");
        if (chosen && chosen.item.action) chosen.item.action();
      });
    });

    panel.classList.add("open");
  };

  input.addEventListener("input", (e) => performSearch(e.target.value));
  input.addEventListener("focus", (e) => {
    if (e.target.value.trim().length >= 2) performSearch(e.target.value);
  });

  document.addEventListener("click", (e) => {
    if (!panel.contains(e.target) && e.target !== input) {
      panel.classList.remove("open");
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      input.focus();
      input.select();
    } else if (e.key === "Escape") {
      panel.classList.remove("open");
    }
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
