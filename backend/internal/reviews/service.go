package reviews

type Service struct {
	repo Repository
}

func NewService(repo Repository) *Service {
	return &Service{
		repo: repo,
	}
}

func (s *Service) CreateReview(review *Review) error {
	return s.repo.CreateReview(review)
}

func (s *Service) GetTutorialReviews(tutorialID string) ([]Review, error) {
	return s.repo.GetTutorialReviews(tutorialID)
}

func (s *Service) GetTutorialRating(tutorialID string) (float64, int, error) {
	return s.repo.GetTutorialRating(tutorialID)
}
