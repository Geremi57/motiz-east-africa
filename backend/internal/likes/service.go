package likes

type Service struct {
	repo Repository
}

func NewService(repo Repository) *Service{
	return &Service{
		repo: repo,
	}
}


func (s *Service) ToggleLike(id string, userID int) error {
    return s.repo.ToggleLike(id, userID)
}

func (s *Service) GetLikeCount(id string)(int,error){
    return s.repo.GetLikeCount(id)
}

func (s *Service) HasLiked(id string,userID int)(bool,error){
    return s.repo.HasLiked(id,userID)
}