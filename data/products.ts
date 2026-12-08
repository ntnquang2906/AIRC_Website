import type { Localized, Product } from "@/lib/content/types";

export const products: Localized<Product> = {
    en: [
        {
            id: 1,
            slug: "vietnamese-question-answering",
            date: "2025",
            pinned: true,
            title: "Vietnamese Question Answering",
            description:
                "A Vietnamese question answering system developed by PhD candidate Nguyen Van Nha and registered on Portal 57 of the Ministry of Science and Technology in 2025.",
            fullDescription:
                "Vietnamese Question Answering is a Vietnamese-language question answering system developed by PhD candidate Nguyen Van Nha. The product was officially registered on Portal 57 of the Ministry of Science and Technology in 2025, marking an important step in the development and recognition of Vietnamese natural language processing applications.",
            content: [
                "The system is designed to understand questions in Vietnamese and provide accurate answers based on given knowledge sources.",
                "It contributes to the advancement of Vietnamese natural language processing and supports the development of intelligent information access systems for practical use.",
                "This product represents one of the center’s notable research and application outcomes in 2025.",
            ],
            image: "/images/VQA.png",
            video: "/videos/products/VQA.mp4",
        },
        {
            id: 2,
            slug: "ai-commentator",
            date: "2025-09",
            pinned: true,
            title: "AI Commentator",
            description:
                "A multi-module AI platform for real-time football video understanding, automatic commentary generation, and voice style replication, developed by Engineer Hoang Duc Trung’s team for AIRENA and deployed for BeIN in the United States in September 2025.",
            fullDescription:
                "AI Commentator is a multi-module artificial intelligence platform capable of processing live football match video streams in real time to detect events, summarize situations, and automatically generate commentary aligned with the match context. A key technological strength of the system lies in its ability to replicate voice and commentary style, enabling the creation of digital replicas of commentators with natural intonation and emotional expression. The platform is equipped with a tightly controlled back-office mechanism that allows editors to intervene, adjust, or stop broadcasts when necessary, while also supporting flexible deployment across on-premise, cloud, and hybrid infrastructures.",
            content: [
                "The product effectively addresses the challenge of scaling sports broadcasting in a context where the number of matches continues to grow while the availability of high-quality commentators remains limited. The platform enables simultaneous commentary generation for multiple matches while maintaining consistent content quality and emotional delivery.",
                "Viewers can experience personalized commentary voices based on their preferences, which enhances engagement and adds value to the media experience across broadcasting channels.",
                "Its usefulness extends beyond traditional sports television. The platform can be used to generate commentary for television and OTT channels, automatically produce voice-over for highlight videos on social media, and support esports environments that require rapid and continuous reactions.",
                "In addition, the technology can support education and training through commentary simulation and tactical analysis, while also providing in-depth reports for professional teams. Another important application direction is accessibility, including audio content for visually impaired audiences and multilingual commentary services.",
                "As a Make in Vietnam product, the system reflects the capability of Vietnamese researchers and engineers to master the full pipeline from data and algorithms to deployment infrastructure. The collaboration between a domestic research unit and an international enterprise has produced a solution that is both scientifically grounded and closely aligned with real market demands.",
                "Overall, the model goes beyond merely automating commentary. It opens a long-term development direction for sports media through the combination of automation and human control, localized content generation, and attention to copyright, broadcasting ethics, and safe large-scale deployment across different markets.",
            ],
            image: "/images/AC.png",
            video: "/videos/products/AC.mp4",
        },
        {
            id: 3,
            slug: "invoice-llm",
            date: "2025-12",
            title: "Invoice LLM",
            description:
                "An intelligent invoice extraction system developed by PhD candidate Nguyen Van Nha and Engineer Ngo Duc Tam for Crowe Singapore, deployed in December 2025.",
            fullDescription:
                "Invoice LLM is an intelligent invoice extraction system developed by PhD candidate Nguyen Van Nha and Engineer Ngo Duc Tam for Crowe Singapore. The system was deployed in December 2025 to support automated extraction and processing of invoice information with improved efficiency and accuracy.",
            content: [
                "The system is built to automatically extract key information from invoices and transform unstructured document content into usable structured data.",
                "It helps reduce manual processing effort, improve operational efficiency, and support enterprise workflows involving financial documents.",
                "This product demonstrates the center’s applied AI capabilities in document intelligence and enterprise automation.",
            ],
            image: "/images/Invoice.png",
            video: "/videos/products/Invoice.mp4",
        },
        {
            id: 4,
            slug: "gmed-lab-information-system",
            date: "2024",
            pinned: true,
            title: "GMED - Lab Information System",
            description:
                "A laboratory information system developed by Engineer Ngo Duc Tam and team for GMED in 2024.",
            fullDescription:
                "GMED - Lab Information System is a laboratory information management system developed by Engineer Ngo Duc Tam and team for GMED in 2024. The system supports the management, tracking, and organization of laboratory information and workflows in a more efficient and systematic manner.",
            content: [
                "The system is designed to support laboratory operations by managing testing information, sample workflows, and related data in a centralized environment.",
                "It contributes to improving operational consistency, information traceability, and workflow efficiency in laboratory settings.",
                "This product reflects the center’s ability to deliver practical software solutions for healthcare and laboratory management contexts.",
            ],
            image: "/images/GMED.png",
        },
        {
            id: 5,
            slug: "scoring-system",
            date: "2026-08",
            pinned: true,
            title: "Scoring System",
            description:
                "An AI-assisted scoring system for science and technology organizations, developed by Engineer Nguyen Tien Nhat Quang for the Ministry of Science and Technology in August 2026.",
            fullDescription:
                "Scoring System is a platform for evaluating science and technology (S&T) organizations and training institutions, developed by Engineer Nguyen Tien Nhat Quang for the Ministry of Science and Technology in August 2026. Units complete their self-assessment online, the system scores each criterion and checks the supporting evidence with artificial intelligence, and managers get a consolidated view of results across all units.",
            content: [
                "The system has two main roles. Units log in with an account linked to their organization to fill in the evaluation; leaders use the accounts issued to them to manage, score and approve the results. Each role has its own dedicated features.",
                "After logging in, a unit enters its name, selects the relevant functions (basic research, applied research, technology development, socio-economic policy research) and allocates weights according to its registration. It then answers each criterion across the evaluation groups: implementation process, outputs, efficiency and impact, with an answer, an explanatory note and supporting evidence for every question.",
                "Evidence can be uploaded in almost any format: PDF, photos (including iPhone HEIC), Word, Excel, PowerPoint and compressed archives. Integrated AI reads each document to check whether it is valid and relevant to the criterion, such as the issuing unit, the year, signatures and seals, and classifies it as Passed, Needs review or Not passed, with an explanation for each decision.",
                "As soon as the form is submitted, the unit receives its total score out of 100, its classification and detailed feedback for every criterion, and can download a result file containing its answers, scores and evidence for record-keeping or queries.",
                "Leaders see a consolidated dashboard of all units with submission time, total score, classification and number of submissions, can search and filter, review each piece of evidence, revise conclusions or add comments, and export individual or consolidated results to Excel. The interface is available in both Vietnamese and English.",
            ],
            image: "/images/Scoring.png",
            video: "/videos/products/Scoring.mp4",
        },
        {
            id: 6,
            slug: "ai-camera-system",
            date: "2026-08",
            title: "AI Camera System",
            description:
                "A live monitoring and automatic face recognition system with real-time data analytics, developed by Engineer Hoang Duc Trung for the Institute of Information Technology – VNU in August 2026.",
            fullDescription:
                "AI Camera System (AIRC Smart Camera) is a live camera monitoring platform with automatic face recognition and real-time data analytics, developed by Engineer Hoang Duc Trung for the Institute of Information Technology – Vietnam National University, Hanoi in August 2026. Staff are recognized and checked in automatically as they arrive, while managers follow traffic, attendance and alerts on a visual dashboard.",
            content: [
                "The system connects to multiple cameras at once and lets operators watch live streams, switch between cameras and see the status of each device. Every face in the frame is detected and identified automatically, with the person's name displayed directly on the live view.",
                "As soon as a staff member is recognized, the system plays a personalized voice greeting and records the attendance immediately. People who walk in one after another are each recognized and greeted in turn, with no manual check-in step.",
                "All attendance data is synchronized instantly to the analytics dashboard. Managers can follow person detections, the number of people identified, behavior events and high or critical alerts, together with camera status, activity trends and detection statistics by hour and by person.",
                "The appearance history page lists every detection with a snapshot, the person's name and position, start time, duration and the source video, and can be filtered or searched in detail.",
                "Administrators manage staff and face training, automatic attendance, cameras, locations, behavior categories, severity levels and abnormal-environment rules, as well as user accounts, roles and permissions. The interface supports multiple languages.",
            ],
            image: "/images/CameraAI.png",
            video: "/videos/products/CameraAI.mp4",
        },
    ],

    vi: [
        {
            id: 1,
            slug: "vietnamese-question-answering",
            date: "2025",
            pinned: true,
            title: "Hệ thống hỏi đáp tiếng Việt",
            description:
                "Hệ thống hỏi đáp tiếng Việt do NCS. Nguyễn Vạn Nhã thực hiện và đăng ký trên cổng 57 Bộ Khoa học và Công nghệ năm 2025.",
            fullDescription:
                "Hệ thống hỏi đáp tiếng Việt là sản phẩm do NCS. Nguyễn Vạn Nhã thực hiện. Sản phẩm đã được đăng ký trên cổng 57 của Bộ Khoa học và Công nghệ vào năm 2025, đánh dấu một bước tiến quan trọng trong nghiên cứu và ứng dụng xử lý ngôn ngữ tự nhiên tiếng Việt.",
            content: [
                "Hệ thống được thiết kế nhằm hiểu câu hỏi tiếng Việt và cung cấp câu trả lời phù hợp dựa trên các nguồn tri thức đầu vào.",
                "Sản phẩm góp phần thúc đẩy sự phát triển của các ứng dụng xử lý ngôn ngữ tự nhiên tiếng Việt và hỗ trợ xây dựng các hệ thống truy xuất thông tin thông minh trong thực tiễn.",
                "Đây là một trong những kết quả nghiên cứu và ứng dụng tiêu biểu của trung tâm trong năm 2025.",
            ],
            image: "/images/VQA.png",
            video: "/videos/products/VQA.mp4",
        },
        {
            id: 2,
            slug: "ai-commentator",
            date: "2025-09",
            pinned: true,
            title: "Mô hình bình luận viên bóng đá ảo AI",
            description:
                "Nền tảng AI đa mô-đun xử lý video bóng đá thời gian thực, tự động tạo bình luận và tái tạo giọng bình luận, do nhóm Kỹ sư Hoàng Đức Trung thực hiện cho AIRENA và triển khai cho BeIN tại Hoa Kỳ vào tháng 09 năm 2025.",
            fullDescription:
                "Mô hình Bình luận viên bóng đá ảo AI là một nền tảng ứng dụng trí tuệ nhân tạo đa mô-đun, có khả năng xử lý luồng video trận đấu theo thời gian thực để nhận diện diễn biến, tóm tắt tình huống và tự động tạo ra nội dung bình luận phù hợp với bối cảnh. Điểm nổi bật của công nghệ nằm ở khả năng tái tạo giọng nói và phong cách bình luận, cho phép hình thành bản sao số của các bình luận viên với ngữ điệu và cảm xúc tự nhiên. Hệ thống được thiết kế với cơ chế kiểm soát chặt chẽ thông qua back-office, cho phép biên tập viên can thiệp, điều chỉnh hoặc dừng phát khi cần thiết, đồng thời hỗ trợ triển khai linh hoạt trên nhiều hạ tầng như on-premise, cloud hoặc hybrid.",
            content: [
                "Về kết quả, sản phẩm giải quyết hiệu quả bài toán mở rộng quy mô phát sóng trong bối cảnh số lượng trận đấu ngày càng tăng nhưng nguồn lực bình luận viên chất lượng lại hạn chế. Nền tảng cho phép tạo ra bình luận cho nhiều trận đấu cùng lúc mà vẫn đảm bảo chất lượng nội dung và cảm xúc nhất quán.",
                "Đồng thời, người xem có thể trải nghiệm các giọng bình luận được cá nhân hóa theo sở thích, qua đó nâng cao mức độ tương tác và giá trị trải nghiệm trên các kênh truyền thông.",
                "Tính hữu dụng của hệ thống thể hiện ở khả năng ứng dụng rộng rãi vượt ra ngoài phạm vi truyền hình thể thao truyền thống. Nền tảng có thể được sử dụng để tạo nội dung bình luận cho các kênh truyền hình và OTT, tự động sản xuất voice-over cho các video highlight trên mạng xã hội, cũng như phục vụ lĩnh vực thể thao điện tử với yêu cầu phản ứng nhanh và liên tục.",
                "Bên cạnh đó, công nghệ còn hỗ trợ trong giáo dục và đào tạo thông qua mô phỏng bình luận và phân tích chiến thuật, đồng thời cung cấp các báo cáo chuyên sâu phục vụ đội ngũ chuyên môn. Một hướng ứng dụng quan trọng khác là hỗ trợ tiếp cận, chẳng hạn tạo nội dung âm thanh cho người khiếm thị hoặc cung cấp bình luận đa ngôn ngữ.",
                "Về thành quả, đây là một sản phẩm Make in Vietnam do đội ngũ nghiên cứu và kỹ sư Việt Nam làm chủ từ dữ liệu, thuật toán đến hệ thống triển khai. Sự hợp tác giữa đơn vị nghiên cứu trong nước và doanh nghiệp quốc tế đã tạo ra một giải pháp vừa có nền tảng khoa học vững chắc, vừa đáp ứng sát nhu cầu thực tiễn của thị trường. Sản phẩm không chỉ phục vụ nhu cầu trong nước mà còn có tiềm năng xuất khẩu, góp phần khẳng định năng lực công nghệ của Việt Nam trên thị trường quốc tế và thúc đẩy hình thành hệ sinh thái công nghệ thể thao số.",
                "Nhìn chung, mô hình này không chỉ dừng lại ở việc tự động hóa hoạt động bình luận mà còn mở ra hướng phát triển dài hạn cho ngành truyền thông thể thao. Sự kết hợp giữa tự động hóa và kiểm soát của con người, cùng với khả năng bản địa hóa nội dung và đảm bảo các yếu tố bản quyền, đạo đức phát sóng, giúp nền tảng vừa linh hoạt vừa an toàn khi triển khai trên quy mô lớn và ở nhiều thị trường khác nhau.",
            ],
            image: "/images/AC.png",
            video: "/videos/products/AC.mp4",
        },
        {
            id: 3,
            slug: "invoice-llm",
            date: "2025-12",
            title: "Hệ thống trích xuất hóa đơn thông minh",
            description:
                "Hệ thống trích xuất hóa đơn thông minh do NCS. Nguyễn Vạn Nhã và Kỹ sư Ngô Đức Tâm thực hiện cho công ty Crowe Singapore, triển khai vào tháng 12 năm 2025.",
            fullDescription:
                "Invoice LLM là hệ thống trích xuất hóa đơn thông minh do NCS. Nguyễn Vạn Nhã và Kỹ sư Ngô Đức Tâm thực hiện cho công ty Crowe Singapore. Hệ thống được triển khai vào tháng 12 năm 2025 nhằm hỗ trợ tự động hóa quá trình trích xuất và xử lý thông tin hóa đơn với độ chính xác và hiệu quả cao hơn.",
            content: [
                "Hệ thống được xây dựng để tự động nhận diện và trích xuất các thông tin quan trọng từ hóa đơn, chuyển đổi nội dung tài liệu phi cấu trúc thành dữ liệu có cấu trúc.",
                "Sản phẩm giúp giảm khối lượng xử lý thủ công, nâng cao hiệu quả vận hành và hỗ trợ các quy trình nghiệp vụ liên quan đến chứng từ tài chính.",
                "Đây là sản phẩm thể hiện năng lực ứng dụng AI của trung tâm trong lĩnh vực xử lý tài liệu thông minh và tự động hóa doanh nghiệp.",
            ],
            image: "/images/Invoice.png",
            video: "/videos/products/Invoice.mp4",
        },
        {
            id: 4,
            slug: "gmed-lab-information-system",
            date: "2024",
            pinned: true,
            title: "Hệ thống quản lý thông tin xét nghiệm - LIS",
            description:
                "Hệ thống quản lý thông tin xét nghiệm do Kỹ sư Ngô Đức Tâm và nhóm thực hiện cho công ty GMED năm 2024.",
            fullDescription:
                "GMED - Lab Information System là hệ thống quản lý thông tin xét nghiệm do Kỹ sư Ngô Đức Tâm và nhóm thực hiện cho công ty GMED vào năm 2024. Hệ thống hỗ trợ quản lý, theo dõi và tổ chức thông tin xét nghiệm cùng các quy trình liên quan một cách hiệu quả và có hệ thống.",
            content: [
                "Hệ thống được thiết kế nhằm hỗ trợ các hoạt động trong phòng xét nghiệm thông qua việc quản lý thông tin xét nghiệm, luồng mẫu và dữ liệu liên quan trong một môi trường tập trung.",
                "Sản phẩm góp phần nâng cao tính nhất quán trong vận hành, khả năng truy vết thông tin và hiệu quả xử lý quy trình trong bối cảnh phòng xét nghiệm.",
                "Đây là sản phẩm thể hiện năng lực của trung tâm trong việc cung cấp các giải pháp phần mềm ứng dụng cho lĩnh vực y tế và quản lý xét nghiệm.",
            ],
            image: "/images/GMED.png",
        },
        {
            id: 5,
            slug: "scoring-system",
            date: "2026-08",
            pinned: true,
            title: "Hệ thống chấm điểm KHCN",
            description:
                "Hệ thống chấm điểm tổ chức khoa học và công nghệ tích hợp trí tuệ nhân tạo, do KS. Nguyễn Tiến Nhật Quang thực hiện cho Bộ Khoa học và Công nghệ vào tháng 08 năm 2026.",
            fullDescription:
                "Hệ thống chấm điểm KHCN là nền tảng đánh giá các tổ chức khoa học và công nghệ và cơ sở đào tạo, do KS. Nguyễn Tiến Nhật Quang thực hiện cho Bộ Khoa học và Công nghệ vào tháng 08 năm 2026. Đơn vị tự đánh giá trực tuyến, hệ thống chấm điểm từng tiêu chí và dùng trí tuệ nhân tạo để kiểm tra minh chứng đi kèm, giúp lãnh đạo nắm được kết quả tổng hợp của tất cả đơn vị.",
            content: [
                "Hệ thống có hai vai trò chính: đơn vị (người điền) đăng nhập bằng tài khoản liên kết với đơn vị để thực hiện đánh giá; lãnh đạo dùng tài khoản được cấp để quản lý, chấm và duyệt kết quả. Mỗi vai trò có các tính năng chuyên biệt khác nhau.",
                "Sau khi đăng nhập, đơn vị nhập tên, chọn các chức năng tương ứng (nghiên cứu cơ bản, nghiên cứu ứng dụng, phát triển công nghệ, nghiên cứu chính sách kinh tế – xã hội) và chia trọng số đúng theo quy định khi đăng ký. Tiếp đó, đơn vị trả lời đầy đủ từng tiêu chí theo các nhóm: quá trình triển khai, kết quả đầu ra, hiệu quả và tác động, kèm theo đáp án, chú thích và minh chứng cho từng câu.",
                "Minh chứng chấp nhận hầu hết các định dạng: PDF, ảnh chụp (kể cả HEIC của iPhone), Word, Excel, PowerPoint và tệp nén. Trí tuệ nhân tạo được tích hợp để đọc từng tệp, kiểm tra tính đúng đắn và hợp lệ của minh chứng so với tiêu chí, như đơn vị ban hành, năm, chữ ký và con dấu, rồi phân loại Đạt, Cần xem lại hoặc Không đạt kèm giải thích cụ thể.",
                "Ngay khi nộp, đơn vị nhận được kết quả: tổng điểm trên thang 100, xếp loại và nhận xét chi tiết cho từng tiêu chí. Đơn vị có thể tải file kết quả, gồm nội dung đã điền, điểm và minh chứng, để lưu trữ hoặc phục vụ khi có thắc mắc.",
                "Lãnh đạo xem được bảng tổng hợp kết quả của các đơn vị với thời gian nộp, tổng điểm, xếp loại và số lần nộp; có thể tìm kiếm, lọc, xem lại từng minh chứng, chỉnh sửa kết luận hoặc nhận xét, và xuất kết quả riêng hoặc tổng hợp ra Excel. Giao diện hỗ trợ song ngữ Việt – Anh.",
            ],
            image: "/images/Scoring.png",
            video: "/videos/products/Scoring.mp4",
        },
        {
            id: 6,
            slug: "ai-camera-system",
            date: "2026-08",
            title: "Hệ thống Camera AI",
            description:
                "Hệ thống giám sát trực tiếp và nhận diện khuôn mặt tự động, phân tích dữ liệu theo thời gian thực, do KS. Hoàng Đức Trung thực hiện cho Viện CNTT – ĐHQGHN vào tháng 08 năm 2026.",
            fullDescription:
                "Hệ thống Camera AI (AIRC Smart Camera) là nền tảng giám sát camera trực tiếp, nhận diện khuôn mặt tự động và phân tích dữ liệu theo thời gian thực, do KS. Hoàng Đức Trung thực hiện cho Viện Công nghệ Thông tin – Đại học Quốc gia Hà Nội vào tháng 08 năm 2026. Cán bộ được nhận diện và điểm danh tự động ngay khi đến, còn người quản lý theo dõi lưu lượng ra vào, điểm danh và cảnh báo trên bảng điều khiển trực quan.",
            content: [
                "Hệ thống kết nối đồng thời nhiều camera, cho phép xem trực tiếp, chuyển đổi giữa các camera và theo dõi trạng thái hoạt động của từng thiết bị. Mọi khuôn mặt xuất hiện trong khung hình được phát hiện và nhận diện tự động, tên người hiện ngay trên màn hình giám sát.",
                "Ngay khi cán bộ hoàn tất nhận diện, hệ thống phát lời chào cá nhân hóa bằng giọng nói và ghi nhận điểm danh tức thì. Những người tiếp theo bước vào cũng lần lượt được nhận diện và chào hỏi, không cần thao tác điểm danh thủ công.",
                "Toàn bộ dữ liệu điểm danh được đồng bộ tức thì lên Dashboard phân tích. Quản lý dễ dàng theo dõi số lượt phát hiện người, số người được nhận diện, sự kiện hành vi và cảnh báo mức cao/nghiêm trọng, cùng trạng thái camera, diễn biến hoạt động và thống kê phát hiện theo giờ, theo từng người.",
                "Trang lịch sử xuất hiện lưu lại từng lượt phát hiện kèm ảnh chụp, tên và chức vụ, thời gian bắt đầu, thời lượng và video nguồn; có bộ lọc và truy vấn nâng cao để tra cứu nhanh.",
                "Quản trị viên có thể quản lý nhân sự và huấn luyện khuôn mặt, điểm danh tự động, danh sách camera, địa điểm, loại hành vi, mức độ nghiêm trọng và môi trường bất thường, cùng tài khoản người dùng, vai trò và phân quyền. Giao diện hỗ trợ nhiều ngôn ngữ.",
            ],
            image: "/images/CameraAI.png",
            video: "/videos/products/CameraAI.mp4",
        },
    ],
};