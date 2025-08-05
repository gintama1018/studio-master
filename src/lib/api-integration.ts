export interface TrendingProject {
  name: string;
  description: string;
  language: string;
  stars: number;
  url: string;
}

export interface StackOverflowAnswer {
  title: string;
  answer: string;
  tags: string[];
  score: number;
  url: string;
}

export interface DevToArticle {
  title: string;
  description: string;
  tags: string[];
  url: string;
  published_at: string;
}

export class APIIntegration {
  private static instance: APIIntegration;
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  static getInstance(): APIIntegration {
    if (!APIIntegration.instance) {
      APIIntegration.instance = new APIIntegration();
    }
    return APIIntegration.instance;
  }

  private async fetchWithCache<T>(url: string, cacheKey: string): Promise<T> {
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }

    try {
      const response = await fetch(url);
      const data = await response.json();
      this.cache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    } catch (error) {
      console.error(`Error fetching ${url}:`, error);
      return [] as T;
    }
  }

  async getTrendingGitHubProjects(): Promise<TrendingProject[]> {
    // Using GitHub API to get trending repositories
    const url = 'https://api.github.com/search/repositories?q=created:>2024-01-01&sort=stars&order=desc&per_page=5';
    
    try {
      const data = await this.fetchWithCache<any>(url, 'github-trending');
      return data.items?.map((repo: any) => ({
        name: repo.name,
        description: repo.description || 'No description available',
        language: repo.language || 'Unknown',
        stars: repo.stargazers_count,
        url: repo.html_url
      })) || [];
    } catch (error) {
      console.error('Error fetching GitHub trends:', error);
      return [];
    }
  }

  async getStackOverflowAnswers(tag: string = 'javascript'): Promise<StackOverflowAnswer[]> {
    // Using Stack Exchange API
    const url = `https://api.stackexchange.com/2.3/questions?order=desc&sort=votes&tagged=${tag}&site=stackoverflow&pagesize=3`;
    
    try {
      const data = await this.fetchWithCache<any>(url, `stackoverflow-${tag}`);
      return data.items?.map((item: any) => ({
        title: item.title,
        answer: item.body?.substring(0, 200) + '...' || 'No answer available',
        tags: item.tags || [],
        score: item.score,
        url: item.link
      })) || [];
    } catch (error) {
      console.error('Error fetching Stack Overflow answers:', error);
      return [];
    }
  }

  async getDevToArticles(): Promise<DevToArticle[]> {
    // Using Dev.to API
    const url = 'https://dev.to/api/articles?top=1&per_page=3';
    
    try {
      const data = await this.fetchWithCache<DevToArticle[]>(url, 'devto-articles');
      return data.map(article => ({
        title: article.title,
        description: article.description || 'No description available',
        tags: article.tags || [],
        url: article.url,
        published_at: article.published_at
      })) || [];
    } catch (error) {
      console.error('Error fetching Dev.to articles:', error);
      return [];
    }
  }

  async getDailyTechNews(): Promise<string> {
    try {
      const [projects, answers, articles] = await Promise.all([
        this.getTrendingGitHubProjects(),
        this.getStackOverflowAnswers(),
        this.getDevToArticles()
      ]);

      let news = "Aaj ka tech update: ";
      
      if (projects.length > 0) {
        const topProject = projects[0];
        news += `GitHub pe ${topProject.name} trending hai (${topProject.stars} stars). `;
      }
      
      if (answers.length > 0) {
        const topAnswer = answers[0];
        news += `Stack Overflow pe "${topAnswer.title.substring(0, 50)}..." popular hai. `;
      }
      
      if (articles.length > 0) {
        const topArticle = articles[0];
        news += `Dev.to pe "${topArticle.title.substring(0, 50)}..." trending hai.`;
      }

      return news;
    } catch (error) {
      console.error('Error getting daily tech news:', error);
      return "Aaj ka tech update: Internet connection check karo! 😅";
    }
  }

  async getCodingTip(): Promise<string> {
    const tips = [
      "Aaj ka tip: Code ko clean rakho, future you thank karega! 💻",
      "Remember: Debugging is like being a detective! 🔍",
      "Today's wisdom: Comments are love letters to future developers! 💌",
      "Pro tip: Take breaks, your brain needs rest too! ☕",
      "Remember: The best code is the code that others can understand! 📚",
      "Tip: Git commit messages should be clear and descriptive! 🚀",
      "Pro tip: Always test your code before deploying! 🧪",
      "Remember: DRY (Don't Repeat Yourself) principle! 🔄",
      "Tip: Use meaningful variable names! 📝",
      "Pro tip: Keep your dependencies updated! 🔄"
    ];
    
    return tips[Math.floor(Math.random() * tips.length)];
  }
} 