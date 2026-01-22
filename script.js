const tweetInput = document.getElementById("tweetInput");
const charCount = document.getElementById("charCount");
const postBtn = document.getElementById("postTweet");
const tweetsContainer = document.getElementById("tweets");

// Initial dummy data
const DUMMY_TWEETS = [
    {
        id: 1700000000001,
        username: "User",
        handle: "@userHandle",
        time: Date.now() - 300000, 
        content: "Just setting up my X clone! 🚀 #coding #webdev",
        likes: 12,
        retweets: 2,
        replies: 1,
        liked: false
    },
    {
        id: 1700000000002,
        username: "Elon Musk",
        handle: "@elonmusk",
        time: Date.now() - 3600000,
        content: "We are going to Mars soon.",
        likes: 54200,
        retweets: 12000,
        replies: 5000,
        liked: false
    },
    {
        id: 1700000000003,
        username: "Google DeepMind",
        handle: "@DeepMind",
        time: Date.now() - 86400000,
        content: "Announcing Gemini 1.5 Pro. Multimodal capabilities are now better than ever.",
        likes: 8900,
        retweets: 3500,
        replies: 420,
        liked: true
    }
];

let tweets = JSON.parse(localStorage.getItem("tweets")) || DUMMY_TWEETS;

// Utilities
const formatTime = (timestamp) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return "now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d`;
    return new Date(timestamp).toLocaleDateString();
};

const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num;
};

// Render
const renderTweets = () => {
    tweetsContainer.innerHTML = "";
    
    tweets.forEach(tweet => {
        const div = document.createElement("div");
        div.className = "tweet";
        div.innerHTML = `
            <div class="avatar"></div>
            <div class="tweet-content">
                <div class="tweet-header">
                    <span class="tweet-name">${tweet.username}</span>
                    <span class="tweet-handle">${tweet.handle}</span>
                    <span class="tweet-time">· ${formatTime(tweet.time)}</span>
                </div>
                <div class="tweet-text">${linkify(tweet.content)}</div>
                <div class="tweet-footer">
                    <div class="tweet-action blue">
                        <span class="material-symbols-outlined">chat_bubble</span>
                        <span>${formatNumber(tweet.replies || 0)}</span>
                    </div>
                    <div class="tweet-action green">
                        <span class="material-symbols-outlined">repeat</span>
                        <span>${formatNumber(tweet.retweets || 0)}</span>
                    </div>
                    <div class="tweet-action pink ${tweet.liked ? 'liked' : ''}" onclick="toggleLike(${tweet.id}, this)">
                        <span class="material-symbols-outlined">favorite</span>
                        <span class="like-count">${formatNumber(tweet.likes)}</span>
                    </div>
                    <div class="tweet-action blue">
                        <span class="material-symbols-outlined">bar_chart</span>
                        <span>${formatNumber(Math.floor(Math.random() * 10000))}</span>
                    </div>
                    <div class="tweet-action" onclick="deleteTweet(${tweet.id})">
                        <span class="material-symbols-outlined">delete</span>
                    </div>
                </div>
            </div>
        `;
        tweetsContainer.appendChild(div);
    });
};

// Simple linkify function for hashtags and handles
const linkify = (text) => {
    return text
        .replace(/(#\w+)/g, '<span style="color: var(--accent-blue);">$1</span>')
        .replace(/(@\w+)/g, '<span style="color: var(--accent-blue);">$1</span>');
};

const saveTweets = () => {
    localStorage.setItem("tweets", JSON.stringify(tweets));
};

// Event Listeners
tweetInput.addEventListener("input", () => {
    const length = tweetInput.value.length;
    charCount.textContent = length > 0 ? length + " / 280" : "";
    
    if (length > 0) {
        postBtn.disabled = false;
        postBtn.style.opacity = "1";
    } else {
        postBtn.disabled = true;
        postBtn.style.opacity = "0.5";
    }
    
    tweetInput.style.height = "auto";
    tweetInput.style.height = tweetInput.scrollHeight + "px";
});

postBtn.addEventListener("click", () => {
    if (tweetInput.value.trim() === "") return;

    const newTweet = {
        id: Date.now(),
        username: "User",
        handle: "@userHandle",
        time: Date.now(),
        content: tweetInput.value,
        likes: 0,
        retweets: 0,
        replies: 0,
        liked: false
    };

    tweets.unshift(newTweet);
    saveTweets();
    renderTweets();

    tweetInput.value = "";
    charCount.textContent = "";
    postBtn.disabled = true;
    tweetInput.style.height = "auto";
});

// Actions exposed to window for onclick handlers
window.toggleLike = (id, element) => {
    const tweet = tweets.find(t => t.id === id);
    if (tweet) {
        tweet.liked = !tweet.liked;
        tweet.likes += tweet.liked ? 1 : -1;
        saveTweets();
        
        // Optimistic UI update
        const countSpan = element.querySelector('.like-count');
        countSpan.textContent = formatNumber(tweet.likes);
        element.classList.toggle('liked');
    }
    // Don't re-render everything to keep scroll position & standard feel
    // unless strictly necessary (which it isn't for a simple toggle)
};

window.deleteTweet = (id) => {
    if (confirm("Are you sure you want to delete this post?")) {
        tweets = tweets.filter(t => t.id !== id);
        saveTweets();
        renderTweets();
    }
};

// Initial Render
renderTweets();

// Re-render every minute to update relative times
setInterval(renderTweets, 60000);