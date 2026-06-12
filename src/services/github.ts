export interface GitHubTemplate {
  id: number;
  name: string;
  full_name: string;
  description: string;
  html_url: string;
  stargazers_count: number;
  language: string;
  updated_at: string;
  owner: {
    login: string;
    avatar_url: string;
  };
  topics: string[];
}

export const searchTemplates = async (query: string = "template", page: number = 1) => {
  const perPage = 20;
  const searchQuery = query.includes("template") ? query : `${query} template`;
  
  const response = await fetch(
    `https://api.github.com/search/repositories?q=${encodeURIComponent(searchQuery)}&sort=stars&order=desc&per_page=${perPage}&page=${page}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch templates");
  }

  const data = await response.json();
  
  return {
    items: data.items as GitHubTemplate[],
    total_count: data.total_count,
    page,
    per_page: perPage,
  };
};

export const getTemplateByLanguage = async (language: string, page: number = 1) => {
  return searchTemplates(`language:${language} template`, page);
};

export const getTrendingTemplates = async (page: number = 1) => {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const dateStr = oneWeekAgo.toISOString().split('T')[0];
  
  return searchTemplates(`created:>${dateStr} template`, page);
};
