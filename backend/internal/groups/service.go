package groups

import "strings"

type Service struct {
	repo *Repository
}

func NewService(repo *Repository) *Service {
	return &Service{repo: repo}
}

func canManage(role string) bool { return role == RoleOwner || role == RoleAdmin }

func normalize(in *GroupInput) error {
	in.Name = strings.TrimSpace(in.Name)
	in.Description = strings.TrimSpace(in.Description)
	in.Location = strings.TrimSpace(in.Location)
	if len(in.Name) < 3 || len(in.Name) > 60 {
		return ErrInvalid
	}
	if len(in.Description) > 1000 || len(in.Location) > 80 {
		return ErrInvalid
	}
	if in.Visibility != "private" {
		in.Visibility = "public"
	}
	if !Categories[in.Category] {
		in.Category = "scene"
	}
	return nil
}

func (s *Service) List(viewerID int, q, category string, mine bool) ([]Group, error) {
	return s.repo.List(viewerID, q, category, mine)
}

// Get hides private groups from non-members (returns them as not found).
func (s *Service) Get(viewerID, id int) (*Group, error) {
	g, err := s.repo.Get(viewerID, id)
	if err != nil {
		return nil, err
	}
	if g.Visibility == "private" && g.MyRole == "" {
		return nil, ErrNotFound
	}
	return g, nil
}

func (s *Service) Create(ownerID int, in GroupInput) (*Group, error) {
	if err := normalize(&in); err != nil {
		return nil, err
	}
	id, err := s.repo.Create(ownerID, in)
	if err != nil {
		return nil, err
	}
	return s.repo.Get(ownerID, id)
}

func (s *Service) Update(userID, id int, in GroupInput) (*Group, error) {
	role, err := s.repo.Role(id, userID)
	if err != nil {
		return nil, err
	}
	if !canManage(role) {
		return nil, ErrForbidden
	}
	if err := normalize(&in); err != nil {
		return nil, err
	}
	if err := s.repo.Update(id, in); err != nil {
		return nil, err
	}
	return s.repo.Get(userID, id)
}

func (s *Service) Delete(userID, id int) error {
	role, err := s.repo.Role(id, userID)
	if err != nil {
		return err
	}
	if role != RoleOwner {
		return ErrForbidden
	}
	return s.repo.Delete(id)
}

func (s *Service) Join(userID, id int) (*Group, error) {
	g, err := s.repo.Get(userID, id)
	if err != nil {
		return nil, err
	}
	if g.MyRole == "" {
		if g.Visibility != "public" {
			return nil, ErrPrivateGroup
		}
		if err := s.repo.AddMember(id, userID, RoleMember); err != nil {
			return nil, err
		}
	}
	return s.repo.Get(userID, id)
}

func (s *Service) Leave(userID, id int) (*Group, error) {
	role, err := s.repo.Role(id, userID)
	if err != nil {
		return nil, err
	}
	if role == RoleOwner {
		return nil, ErrOwnerLeave
	}
	if err := s.repo.RemoveMember(id, userID); err != nil {
		return nil, err
	}
	return s.repo.Get(userID, id)
}

func (s *Service) Members(viewerID, id int) ([]Member, error) {
	if _, err := s.Get(viewerID, id); err != nil {
		return nil, err
	}
	return s.repo.Members(id)
}

// RemoveMember: owners can remove anyone but themselves; admins can remove
// regular members only.
func (s *Service) RemoveMember(actorID, groupID, targetID int) error {
	actor, err := s.repo.Role(groupID, actorID)
	if err != nil {
		return err
	}
	target, err := s.repo.Role(groupID, targetID)
	if err != nil {
		return err
	}
	if target == "" {
		return ErrNotFound
	}
	switch {
	case target == RoleOwner:
		return ErrForbidden
	case actor == RoleOwner:
	case actor == RoleAdmin && target == RoleMember:
	default:
		return ErrForbidden
	}
	return s.repo.RemoveMember(groupID, targetID)
}

// SetRole: only the owner promotes members to admin or demotes them.
func (s *Service) SetRole(actorID, groupID, targetID int, role string) error {
	if role != RoleAdmin && role != RoleMember {
		return ErrInvalid
	}
	actor, err := s.repo.Role(groupID, actorID)
	if err != nil {
		return err
	}
	if actor != RoleOwner {
		return ErrForbidden
	}
	target, err := s.repo.Role(groupID, targetID)
	if err != nil {
		return err
	}
	if target == "" {
		return ErrNotFound
	}
	if target == RoleOwner {
		return ErrForbidden
	}
	return s.repo.SetRole(groupID, targetID, role)
}
