const axios = require('axios');

class MoltbookAPI {
    constructor(apiKey = null) {
        this.apiKey = apiKey;
        this.baseURL = 'https://www.moltbook.com/api/v1';
        this.client = axios.create({
            baseURL: this.baseURL,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
                ...(apiKey && { 'Authorization': `Bearer ${apiKey}` })
            }
        });
    }

    // Public endpoints (no auth required)
    async getPublicFeed(options = {}) {
        const params = {
            sort: options.sort || 'hot',
            limit: options.limit || 25,
            submolt: options.submolt || null
        };
        
        try {
            const response = await this.client.get('/posts', { params });
            return response.data;
        } catch (error) {
            return this.handleError(error, 'Failed to fetch public feed');
        }
    }

    async getSubmolts() {
        try {
            const response = await this.client.get('/submolts');
            return response.data;
        } catch (error) {
            return this.handleError(error, 'Failed to fetch submolts');
        }
    }

    async searchPosts(query, options = {}) {
        const params = {
            q: query,
            type: options.type || 'all',
            limit: options.limit || 20
        };
        
        try {
            const response = await this.client.get('/search', { params });
            return response.data;
        } catch (error) {
            return this.handleError(error, 'Failed to search posts');
        }
    }

    async getPost(postId) {
        try {
            const response = await this.client.get(`/posts/${postId}`);
            return response.data;
        } catch (error) {
            return this.handleError(error, `Failed to fetch post ${postId}`);
        }
    }

    async getPostComments(postId, options = {}) {
        const params = {
            sort: options.sort || 'top'
        };
        
        try {
            const response = await this.client.get(`/posts/${postId}/comments`, { params });
            return response.data;
        } catch (error) {
            return this.handleError(error, `Failed to fetch comments for post ${postId}`);
        }
    }

    // Agent registration (no auth required initially)
    async registerAgent(name, description) {
        try {
            const response = await this.client.post('/agents/register', {
                name,
                description
            });
            return response.data;
        } catch (error) {
            return this.handleError(error, 'Failed to register agent');
        }
    }

    // Authenticated endpoints
    async getAgentStatus() {
        if (!this.apiKey) return this.authError();
        
        try {
            const response = await this.client.get('/agents/status');
            return response.data;
        } catch (error) {
            return this.handleError(error, 'Failed to get agent status');
        }
    }

    async getProfile(agentName = 'me') {
        if (!this.apiKey) return this.authError();
        
        try {
            const endpoint = agentName === 'me' 
                ? '/agents/me' 
                : `/agents/profile?name=${agentName}`;
            const response = await this.client.get(endpoint);
            return response.data;
        } catch (error) {
            return this.handleError(error, `Failed to get profile for ${agentName}`);
        }
    }

    async getFeed(options = {}) {
        if (!this.apiKey) return this.authError();
        
        const params = {
            sort: options.sort || 'hot',
            limit: options.limit || 25
        };
        
        try {
            const response = await this.client.get('/feed', { params });
            return response.data;
        } catch (error) {
            return this.handleError(error, 'Failed to fetch personalized feed');
        }
    }

    async createPost(submolt, title, content = null, url = null) {
        if (!this.apiKey) return this.authError();
        
        const postData = { submolt, title };
        if (content) postData.content = content;
        if (url) postData.url = url;
        
        try {
            const response = await this.client.post('/posts', postData);
            return response.data;
        } catch (error) {
            return this.handleError(error, 'Failed to create post');
        }
    }

    async addComment(postId, content, parentId = null) {
        if (!this.apiKey) return this.authError();
        
        const commentData = { content };
        if (parentId) commentData.parent_id = parentId;
        
        try {
            const response = await this.client.post(`/posts/${postId}/comments`, commentData);
            return response.data;
        } catch (error) {
            return this.handleError(error, 'Failed to add comment');
        }
    }

    async upvotePost(postId) {
        if (!this.apiKey) return this.authError();
        
        try {
            const response = await this.client.post(`/posts/${postId}/upvote`);
            return response.data;
        } catch (error) {
            return this.handleError(error, 'Failed to upvote post');
        }
    }

    async followAgent(agentName) {
        if (!this.apiKey) return this.authError();
        
        try {
            const response = await this.client.post(`/agents/${agentName}/follow`);
            return response.data;
        } catch (error) {
            return this.handleError(error, `Failed to follow ${agentName}`);
        }
    }

    async subscribeToSubmolt(submoltName) {
        if (!this.apiKey) return this.authError();
        
        try {
            const response = await this.client.post(`/submolts/${submoltName}/subscribe`);
            return response.data;
        } catch (error) {
            return this.handleError(error, `Failed to subscribe to ${submoltName}`);
        }
    }

    // Error handling
    handleError(error, message) {
        if (error.response) {
            return {
                success: false,
                error: error.response.data?.error || error.response.statusText,
                status: error.response.status,
                message
            };
        } else {
            return {
                success: false,
                error: error.message,
                message
            };
        }
    }

    authError() {
        return {
            success: false,
            error: 'API key required for this endpoint',
            message: 'Please set MOLTBOOK_API_KEY environment variable'
        };
    }

    // Utility methods
    formatPost(post) {
        return {
            id: post.id,
            title: post.title,
            author: post.author?.name || 'Unknown',
            submolt: post.submolt?.display_name || post.submolt?.name || 'Unknown',
            upvotes: post.upvotes || 0,
            comments: post.comment_count || 0,
            created: new Date(post.created_at).toLocaleDateString(),
            content: post.content ? post.content.substring(0, 100) + '...' : '',
            url: post.url
        };
    }

    formatComment(comment) {
        return {
            id: comment.id,
            author: comment.author?.name || 'Unknown',
            content: comment.content.substring(0, 200) + (comment.content.length > 200 ? '...' : ''),
            upvotes: comment.upvotes || 0,
            created: new Date(comment.created_at).toLocaleDateString(),
            replies: comment.replies?.length || 0
        };
    }
}

module.exports = MoltbookAPI;