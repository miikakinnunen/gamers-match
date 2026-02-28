package config

// Simple ErrorStack impl. usage example in userProfileHandler.go
type ErrorStack struct {
	Errors    []error
	HasErrors bool
}

func (m *ErrorStack) CheckError(err error, errorMessage string) {
	if err != nil {
		m.Errors = append(m.Errors, err)
		Logger.Println(errorMessage)
		m.HasErrors = true
	}
}

func (m *ErrorStack) GetAsString() string {
	r := ""
	for _, e := range m.Errors {
		r += "Error: " + e.Error()
	}
	return r
}
