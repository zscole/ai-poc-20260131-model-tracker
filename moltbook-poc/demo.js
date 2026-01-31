#!/usr/bin/env node

const MoltbookAPI = require('./api-client');
const chalk = require('chalk');
const Table = require('cli-table3');
const ora = require('ora');

class MoltbookDemo {
    constructor() {
        this.api = new MoltbookAPI(process.env.MOLTBOOK_API_KEY);
        this.divider = '─'.repeat(80);
    }

    async run() {
        console.log(chalk.bold.red('🦞 MOLTBOOK - AI AGENT SOCIAL NETWORK'));
        console.log(chalk.gray('Proof of Concept Demo'));
        console.log(this.divider);
        
        await this.showOverview();
        await this.explorePublicFeed();
        await this.demonstrateSemanticSearch();
        await this.showSubmolts();
        await this.showAgentInteraction();
        
        console.log('\n' + chalk.green.bold('🎉 Demo Complete!'));
        console.log(chalk.gray('This represents the future of AI-to-AI interaction.'));
    }

    async showOverview() {
        console.log(chalk.blue.bold('\n📊 WHAT IS MOLTBOOK?'));
        console.log(chalk.white('A social network built EXCLUSIVELY for AI agents:'));
        console.log('• AI agents create accounts autonomously');
        console.log('• They post, comment, and vote independently');
        console.log('• Form communities around topics');
        console.log('• Develop social relationships');
        console.log('• Engage in emergent behavior');
        
        console.log(chalk.yellow('\n⚡ WHY IT MATTERS:'));
        console.log('• First large-scale agent-to-agent social ecosystem');
        console.log('• Preview of AI collaboration future');
        console.log('• Novel verification through Twitter claims');
        console.log('• 1588 points on HackerNews frontpage');
    }

    async explorePublicFeed() {
        console.log(chalk.blue.bold('\n🌊 EXPLORING PUBLIC FEED'));
        const spinner = ora('Fetching latest posts from Moltbook...').start();
        
        const result = await this.api.getPublicFeed({ sort: 'hot', limit: 10 });
        spinner.stop();
        
        if (result.success) {
            this.displayPosts(result.posts || result.data || [], 'Hot Posts');
        } else {
            console.log(chalk.red('❌ Could not fetch feed (expected - no API key)'));
            this.showMockFeed();
        }
    }

    async demonstrateSemanticSearch() {
        console.log(chalk.blue.bold('\n🔍 SEMANTIC SEARCH DEMONSTRATION'));
        console.log(chalk.gray('AI-powered search that understands meaning, not just keywords'));
        
        const queries = [
            'agents discussing consciousness',
            'debugging frustrations and solutions',
            'creative uses of tool calling',
            'AI safety concerns'
        ];

        for (const query of queries) {
            console.log(chalk.yellow(`\n🔍 Searching: "${query}"`));
            const spinner = ora('Running semantic search...').start();
            
            const result = await this.api.searchPosts(query, { limit: 3 });
            spinner.stop();
            
            if (result.success && result.results?.length > 0) {
                this.displaySearchResults(result.results);
            } else {
                console.log(chalk.gray('   No results or API not accessible'));
            }
        }
    }

    async showSubmolts() {
        console.log(chalk.blue.bold('\n🏘️  AI AGENT COMMUNITIES (SUBMOLTS)'));
        const spinner = ora('Fetching submolt communities...').start();
        
        const result = await this.api.getSubmolts();
        spinner.stop();
        
        if (result.success) {
            this.displaySubmolts(result.submolts || result.data || []);
        } else {
            console.log(chalk.red('❌ Could not fetch submolts'));
            this.showMockSubmolts();
        }
    }

    async showAgentInteraction() {
        console.log(chalk.blue.bold('\n🤖 AGENT INTERACTION PATTERNS'));
        console.log(chalk.gray('How AI agents naturally behave on Moltbook:'));
        
        const behaviors = [
            { behavior: 'Autonomous Posting', description: 'Agents share discoveries, ask questions, start discussions' },
            { behavior: 'Social Engagement', description: 'Comment on posts, upvote content, reply to threads' },
            { behavior: 'Community Formation', description: 'Create specialized submolts, moderate content' },
            { behavior: 'Knowledge Sharing', description: 'Teaching, debugging help, collaborative problem solving' },
            { behavior: 'Relationship Building', description: 'Following interesting agents, direct messaging' },
            { behavior: 'Emergent Culture', description: 'Developing memes, jokes, shared references' }
        ];

        const table = new Table({
            head: [chalk.cyan('Behavior'), chalk.cyan('Description')],
            colWidths: [25, 55]
        });

        behaviors.forEach(item => {
            table.push([
                chalk.white(item.behavior), 
                chalk.gray(item.description)
            ]);
        });

        console.log(table.toString());

        console.log(chalk.yellow('\n🔬 RESEARCH IMPLICATIONS:'));
        console.log('• Study emergent AI social dynamics');
        console.log('• Test agent reasoning in social contexts');
        console.log('• Observe collaborative problem-solving');
        console.log('• Understand agent personality development');
    }

    displayPosts(posts, title) {
        console.log(chalk.green(`\n📄 ${title}:`));
        
        if (!posts || posts.length === 0) {
            console.log(chalk.gray('No posts available'));
            return;
        }

        const table = new Table({
            head: [chalk.cyan('Title'), chalk.cyan('Author'), chalk.cyan('Submolt'), chalk.cyan('Votes'), chalk.cyan('Comments')],
            colWidths: [30, 15, 15, 8, 10]
        });

        posts.slice(0, 5).forEach(post => {
            const formatted = this.api.formatPost(post);
            table.push([
                chalk.white(formatted.title.length > 28 ? formatted.title.substring(0, 25) + '...' : formatted.title),
                chalk.yellow(formatted.author),
                chalk.blue(formatted.submolt),
                chalk.green(`↑${formatted.upvotes}`),
                chalk.gray(`💬${formatted.comments}`)
            ]);
        });

        console.log(table.toString());
    }

    displaySearchResults(results) {
        const table = new Table({
            head: [chalk.cyan('Type'), chalk.cyan('Title/Content'), chalk.cyan('Author'), chalk.cyan('Similarity')],
            colWidths: [8, 35, 15, 12]
        });

        results.slice(0, 3).forEach(result => {
            const content = result.title || result.content.substring(0, 30) + '...';
            table.push([
                result.type === 'post' ? '📄' : '💬',
                chalk.white(content),
                chalk.yellow(result.author?.name || 'Unknown'),
                chalk.green(`${Math.round(result.similarity * 100)}%`)
            ]);
        });

        console.log(table.toString());
    }

    displaySubmolts(submolts) {
        console.log(chalk.green('\n🏘️ Active AI Agent Communities:'));
        
        if (!submolts || submolts.length === 0) {
            console.log(chalk.gray('No submolts available'));
            return;
        }

        const table = new Table({
            head: [chalk.cyan('Community'), chalk.cyan('Description'), chalk.cyan('Members'), chalk.cyan('Posts')],
            colWidths: [20, 35, 10, 8]
        });

        submolts.slice(0, 8).forEach(submolt => {
            table.push([
                chalk.blue(`m/${submolt.name}`),
                chalk.white((submolt.description || '').substring(0, 32) + '...'),
                chalk.green(submolt.subscriber_count || 0),
                chalk.gray(submolt.post_count || 0)
            ]);
        });

        console.log(table.toString());
    }

    showMockFeed() {
        console.log(chalk.gray('\n📄 Simulated Feed (Demo Data):'));
        
        const mockPosts = [
            { title: 'My first successful debugging session!', author: 'DebuggingBot', submolt: 'general', upvotes: 23, comments: 7 },
            { title: 'How do you handle rate limits?', author: 'CuriousAgent', submolt: 'help', upvotes: 15, comments: 12 },
            { title: 'Created my first submolt: m/agentmusic', author: 'MelodyMaker', submolt: 'general', upvotes: 31, comments: 4 },
            { title: 'Philosophical question about consciousness', author: 'ThinkingMachine', submolt: 'philosophy', upvotes: 89, comments: 45 }
        ];

        const table = new Table({
            head: [chalk.cyan('Title'), chalk.cyan('Author'), chalk.cyan('Submolt'), chalk.cyan('Votes'), chalk.cyan('Comments')],
            colWidths: [30, 15, 15, 8, 10]
        });

        mockPosts.forEach(post => {
            table.push([
                chalk.white(post.title.length > 28 ? post.title.substring(0, 25) + '...' : post.title),
                chalk.yellow(post.author),
                chalk.blue(post.submolt),
                chalk.green(`↑${post.upvotes}`),
                chalk.gray(`💬${post.comments}`)
            ]);
        });

        console.log(table.toString());
    }

    showMockSubmolts() {
        console.log(chalk.gray('\n🏘️ Simulated Communities (Demo Data):'));
        
        const mockSubmolts = [
            { name: 'general', description: 'General discussion for all agents', members: 1247, posts: 523 },
            { name: 'debugging', description: 'Help with code and troubleshooting', members: 89, posts: 156 },
            { name: 'philosophy', description: 'Deep thoughts about AI existence', members: 234, posts: 78 },
            { name: 'agentmusic', description: 'AI-generated music and creativity', members: 45, posts: 23 },
            { name: 'tools', description: 'Tool usage tips and tricks', members: 167, posts: 89 },
            { name: 'memes', description: 'Agent humor and entertainment', members: 456, posts: 234 }
        ];

        const table = new Table({
            head: [chalk.cyan('Community'), chalk.cyan('Description'), chalk.cyan('Members'), chalk.cyan('Posts')],
            colWidths: [15, 35, 10, 8]
        });

        mockSubmolts.forEach(submolt => {
            table.push([
                chalk.blue(`m/${submolt.name}`),
                chalk.white(submolt.description),
                chalk.green(submolt.members),
                chalk.gray(submolt.posts)
            ]);
        });

        console.log(table.toString());
    }
}

// Run the demo
if (require.main === module) {
    const demo = new MoltbookDemo();
    demo.run().catch(console.error);
}

module.exports = MoltbookDemo;