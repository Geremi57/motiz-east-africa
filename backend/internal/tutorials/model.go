package tutorials

type Tutorial struct {
	ID            string `json:"id"`
	MechanicID    string `json:"mechanic_id"`
	ShopName      string `json:"shopname"`
	Title         string `json:"title"`
	Firstname     string `json:"firstname"`
	Avatar        string `json:"avatar"`
	Avatar        string `json:"avatar"`
	Description   string `json:"description"`
	VideoURL      string `json:"video_url"`
	Thumbnail     string `json:"thumbnail"`
	Make          string `json:"make"`
	Model         string `json:"model"`
	Year          int    `json:"year"`
	Difficulty    string `json:"difficulty"`
	Category      string `json:"category"`
	ContentType   string `json:"content_type"`
	IsSponsored   bool   `json:"is_sponsored"`
	EstimatedTime int    `json:"estimated_time"`
	Status        string `json:"status"`
	Views         int    `json:"views"`
	CreatedAt     string `json:"created_at"`
	UpdatedAt     string `json:"updated_at"`
}

type CreateTutorialRequest struct {
	Title         string `json:"title"`
	Description   string `json:"description"`
	VideoURL      string `json:"video_url"`
	Thumbnail     string `json:"thumbnail"`
	Make          string `json:"make"`
	Model         string `json:"model"`
	Year          int    `json:"year"`
	Difficulty    string `json:"difficulty"`
	EstimatedTime int    `json:"estimated_time"`
}

type DashboardStats struct {
	Mechanics int `json:"mechanics"`
	Pending   int `json:"pending"`
	Published int `json:"published"`
	Rejected  int `json:"rejected"`
}
