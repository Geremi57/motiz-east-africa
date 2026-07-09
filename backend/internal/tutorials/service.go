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

func (s *Service) AddView(tutorialID string, userID int) error {
	return s.repo.AddView(tutorialID, userID)
}

func (s *Service) GetViewCount(tutorialID string) (int, error) {
	return s.repo.GetViewCount(tutorialID)
}

func (s *Service) GetAllTutorials() ([]Tutorial, error) {
	return s.repo.GetAllTutorials()
}

func (s *Service) UpdateTutorialStatus(id, status string) error {
	return s.repo.UpdateTutorialStatus(id, status)
}

func (s *Service) GetDashboardStats() (*DashboardStats, error) {
    return s.repo.GetDashboardStats()
}

func (s *Service) GetPublishedTutorials() ([]Tutorial, error) {
    return s.repo.GetAllPublishedTutorials()
}

func (s *Service) GetTutorialByIDAdmin(id string) (*Tutorial, error) {
    return s.repo.GetTutorialByIDAdmin(id)
}