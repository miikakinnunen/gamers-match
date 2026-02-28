package graph

import (
	"strconv"
	"sync"
)

type GraphConnectionRequest struct {
	FromUserID int
	ToUserID   int
	Status     string
}

type PubSub struct {
	mu          sync.Mutex
	subscribers map[string][]chan GraphConnectionRequest
}

var GlobalPubSub = &PubSub{
	subscribers: make(map[string][]chan GraphConnectionRequest),
}

func (ps *PubSub) Subscribe(userID string) <-chan GraphConnectionRequest {
	ps.mu.Lock()
	defer ps.mu.Unlock()

	ch := make(chan GraphConnectionRequest, 1)
	ps.subscribers[userID] = append(ps.subscribers[userID], ch)
	return ch
}

func (ps *PubSub) Unsubscribe(userID string, ch <-chan GraphConnectionRequest) {
	ps.mu.Lock()
	defer ps.mu.Unlock()

	subs := ps.subscribers[userID]
	for i, sub := range subs {
		if sub == ch {
			ps.subscribers[userID] = append(subs[:i], subs[i+1:]...)
			close(sub)
			break
		}
	}

	if len(ps.subscribers[userID]) == 0 {
		delete(ps.subscribers, userID)
	}
}

func (ps *PubSub) Publish(request GraphConnectionRequest) {
	ps.mu.Lock()
	defer ps.mu.Unlock()

	for _, ch := range ps.subscribers[strconv.Itoa(request.ToUserID)] {
		ch <- request
	}
}
