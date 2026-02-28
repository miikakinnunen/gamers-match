import React, { Component } from 'react';

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        // Initialize state to track whether an error has occurred
        this.state = { hasError: false };
    }

    // This lifecycle method is invoked after an error has been thrown by a descendant component
    // It receives the error that was thrown as a parameter and should return a value to update state
    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI
        return { hasError: true };
    }

    // This lifecycle method is called after an error has been thrown by a descendant component
    // It receives two parameters: the error that was thrown and an object with a componentStack key
    componentDidCatch(error, errorInfo) {
        // Log the error to the console
        // In a production app, you would log this to an error reporting service
        console.error("ErrorBoundary caught an error", error, errorInfo);
    }

    render() {
        // Check if an error has occurred
        if (this.state.hasError) {
            // Render fallback UI if an error has occurred
            // This could be customized to show more detailed error information or retry options
            return <h1>Something went wrong.</h1>;
        }

        // If no error has occurred, render the children normally
        return this.props.children;
    }
}

export default ErrorBoundary;