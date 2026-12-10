// Nhãn nhỏ dùng ở nhiều trang (trước đây viết thẳng trong từng component).
// Để ở đây để máy chủ biết toàn bộ chữ của website khi dịch sang ngôn ngữ khác.

export const navbarOrgName = {
    vi: ["Trung tâm Nghiên cứu tiên tiến quốc tế", "về Trí tuệ nhân tạo ứng dụng"],
    en: ["Artificial Intelligence", "Research Center"],
};

export const languageLabels = {
    vi: { choose: "Chọn ngôn ngữ", machine: "Bản dịch tự động", translating: "Đang dịch…" },
    en: { choose: "Choose language", machine: "Machine translation", translating: "Translating…" },
};

export const detailLabels = {
    en: { details: "Detailed Information", summary: "Summary" },
    vi: { details: "Thông tin chi tiết", summary: "Tóm tắt" },
};

export const productDetailLabels = {
    en: { back: "Back to Products", overview: "Product Overview", name: "Product Name" },
    vi: { back: "Quay lại Sản phẩm", overview: "Tổng quan sản phẩm", name: "Tên sản phẩm" },
};

export const activityDetailLabels = {
    en: { back: "Back to Activities", overview: "Activity Overview", name: "Activity Name", dateTime: "Date and Time" },
    vi: { back: "Quay lại Hoạt động", overview: "Tổng quan hoạt động", name: "Tên hoạt động", dateTime: "Ngày và thời gian" },
};

export const researchDetailLabels = {
    en: { back: "Back to Research", overview: "Research Overview", name: "Research Title", category: "Category", status: "Status" },
    vi: { back: "Quay lại Nghiên cứu", overview: "Tổng quan nghiên cứu", name: "Tên nghiên cứu", category: "Chủ đề", status: "Tiến độ" },
};

export const partnerDetailLabels = {
    en: { back: "Back to Cooperation", overview: "Partnership Overview", name: "Partner Name" },
    vi: { back: "Quay lại Hợp tác", overview: "Tổng quan đối tác", name: "Tên đối tác" },
};

export const extraLinksLabels = {
    en: { title: "Related links", video: "Video" },
    vi: { title: "Liên kết thêm", video: "Video" },
};

export const carouselLabels = {
    en: { next: "Next image", prev: "Previous image", goTo: "Go to image", of: "of" },
    vi: { next: "Ảnh tiếp theo", prev: "Ảnh trước", goTo: "Xem ảnh", of: "/" },
};

export const yearGroupLabels = {
    en: { other: "Other" },
    vi: { other: "Khác" },
};

// Các hướng nghiên cứu nổi quanh ảnh ở hero trang chủ (cùng thứ tự với vị trí trong hero-section).
export const heroDirectionLabels = {
    vi: {
        listLabel: "Hướng nghiên cứu",
        items: [
            "Học máy",
            "Bản sao số",
            "Logic mờ & tính toán mềm",
            "IoT & dữ liệu cảm biến",
            "Thị giác máy tính",
            "Xử lý ngôn ngữ tự nhiên",
            "Dự báo chuỗi thời gian",
            "Hệ gợi ý & khai phá dữ liệu",
            "Trí tuệ đa phương tiện",
        ],
    },
    en: {
        listLabel: "Research directions",
        items: [
            "Machine Learning",
            "Digital Twin",
            "Fuzzy Logic & Soft Computing",
            "IoT & Sensor Data",
            "Computer Vision",
            "Natural Language Processing",
            "Time-series Forecasting",
            "Recommender Systems & Data Mining",
            "Multimedia Intelligence",
        ],
    },
};

export const contactPageLabels = {
    vi: {
        locationTitle: "Vị trí trung tâm",
        locationSubtitle: "Xem vị trí của trung tâm trên bản đồ",
        viewOnMaps: "Xem trên Google Maps",
        sendTitle: "Gửi liên hệ",
        sendSubtitle: "Hãy gửi thông tin và thắc mắc của bạn, chúng tôi sẽ phản hồi sớm nhất.",
    },
    en: {
        locationTitle: "Our Location",
        locationSubtitle: "Find our center on the map",
        viewOnMaps: "View on Google Maps",
        sendTitle: "Send Message",
        sendSubtitle: "Send us your information and inquiries, and we will respond as soon as possible.",
    },
};

export const aboutPageLabels = {
    vi: { carouselAlt: "Hoạt động của AIRC" },
    en: { carouselAlt: "AIRC activities" },
};
