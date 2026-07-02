package tutorials

type Service struct {
	repo Repository
}

func NewService(repo Repository) *Service{
	return &Service{
		repo: repo,
	}
}

func (s *Service) CreateTutorial(t *Tutorial) error{
	return s.repo.CreateTutorial(t);
}


func (s *Service) GetTutorialsByMechanic(mechanicID string) ([]Tutorial, error) {
	return s.repo.GetTutorialsByMechanic(mechanicID)
}

func (s *Service) GetTutorialByID(id string) (*Tutorial, error) {
	return s.repo.GetTutorialByID(id)
}