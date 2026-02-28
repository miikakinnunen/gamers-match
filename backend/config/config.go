package config

import (
	"fmt"
	"io"
	"log"
	"os"
)

// use colors for debugging or clear separations if needed/wanted
// Green = successful action, Blue = notification/personal test, Red = error
// we can trim out unnecessary message returns later on
const (
	Underline = "\033[4m"
	Reset     = "\033[0m"
	Green     = "\033[32m"
	Blue      = "\033[1;34m"
	Bold      = "\033[1m"
	Red       = "\x1b[31m"
)

var Logger *log.Logger

// if you want to print and log errors, use logger.Printf()
// if you want to log an error and cause the program to exit, use logger.Fatalf()
func InitConfigs() error {
	logFile, err := os.Create("errors.log")
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error creating log file: %v\n", err)
		os.Exit(1)
	}
	defer logFile.Close()

	Logger = log.New(io.MultiWriter(os.Stderr, logFile), "ERROR: ", log.Ldate|log.Ltime|log.Lshortfile)

	return nil
}
