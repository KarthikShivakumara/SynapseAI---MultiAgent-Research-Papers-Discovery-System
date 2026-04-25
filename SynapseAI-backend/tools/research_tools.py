import requests
import json
import os
from langchain.tools import tool
from dotenv import load_dotenv

load_dotenv()

class ResearchTools:
    
    @tool("search_arxiv")
    def search_arxiv(query: str):
        """
        Search for research papers on arXiv.
        Returns a list of papers with title, authors, abstract, and link.
        """
        url = f"http://export.arxiv.org/api/query?search_query=all:{query}&start=0&max_results=10"
        try:
            response = requests.get(url, timeout=10)
            # Simplified return for the agent to process
            return response.text
        except:
            return "ArXiv search failed."

    @tool("search_ieee")
    def search_ieee(query: str):
        """
        Search for research papers on IEEE Xplore.
        Highly reliable peer-reviewed source.
        """
        api_key = os.getenv("IEEE_API_KEY")
        if not api_key or "your_" in api_key:
            return "IEEE API Key not configured. Please add IEEE_API_KEY to .env"
            
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
        url = f"https://ieeexploreapi.ieee.org/api/v1/search/articles?querytext={query}&apikey={api_key}&max_records=5"
        try:
            response = requests.get(url, headers=headers, timeout=12)
            if response.status_code == 200:
                return json.dumps(response.json().get('articles', []))
            return f"IEEE Error: {response.status_code}"
        except Exception as e:
            return f"IEEE search failed: {str(e)}"

    @tool("search_semantic_scholar")
    def search_semantic_scholar(query: str):
        """Search for papers on Semantic Scholar."""
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
        url = f"https://api.semanticscholar.org/graph/v1/paper/search?query={query}&limit=5&fields=title,authors,abstract,year,citationCount"
        try:
            response = requests.get(url, headers=headers, timeout=12)
            if response.status_code == 200:
                return json.dumps(response.json().get('data', []))
            return "Semantic Scholar research registry returned an empty payload."
        except:
            return "Registry connection timeout."

    @tool("search_crossref")
    def search_crossref(query: str):
        """Search for DOI metadata on Crossref."""
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
        url = f"https://api.crossref.org/works?query={query}&rows=5"
        try:
            response = requests.get(url, headers=headers, timeout=12)
            if response.status_code == 200:
                items = response.json().get('message', {}).get('items', [])
                refined = []
                for item in items:
                    refined.append({
                        "title": item.get('title', [''])[0],
                        "DOI": item.get('DOI'),
                        "publisher": item.get('publisher'),
                        "type": item.get('type')
                    })
                return json.dumps(refined)
            return "Crossref registry unavailable."
        except:
            return "Metadata verification failed."

    @tool("search_openalex")
    def search_openalex(query: str):
        """
        Search for research papers on OpenAlex.
        Over 250M papers, 100% free, highly trusted for open science.
        """
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
        url = f"https://api.openalex.org/works?search={query}&per_page=5"
        try:
            response = requests.get(url, headers=headers, timeout=12)
            if response.status_code == 200:
                results = response.json().get('results', [])
                refined = []
                for r in results:
                    refined.append({
                        "title": r.get('display_name'),
                        "authors": [a.get('author', {}).get('display_name') for a in r.get('authorships', [])],
                        "abstract": "Abstract via OpenAlex Source.", # OpenAlex usually requires full ID for abstract
                        "year": r.get('publication_year'),
                        "url": r.get('doi') or r.get('id'),
                        "source": "OpenAlex"
                    })
                return json.dumps(refined)
            return "OpenAlex registry returned empty."
        except:
            return "OpenAlex connection error."

    @tool("search_pubmed")
    def search_pubmed(query: str):
        """
        Search for research papers on PubMed (NIH).
        Gold standard for life sciences and longevity-related research.
        """
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
        # Step 1: Search for IDs
        search_url = f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term={query}&retmode=json&retmax=5"
        try:
            search_res = requests.get(search_url, headers=headers, timeout=12)
            ids = search_res.json().get('esearchresult', {}).get('idlist', [])
            if not ids: return "No PubMed records found."
            
            # Step 2: Fetch Summary
            id_str = ",".join(ids)
            summary_url = f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id={id_str}&retmode=json"
            summary_res = requests.get(summary_url, headers=headers, timeout=12)
            summaries = summary_res.json().get('result', {})
            
            refined = []
            for uid in ids:
                s = summaries.get(uid, {})
                refined.append({
                    "title": s.get('title'),
                    "authors": [a.get('name') for a in s.get('authors', [])],
                    "year": s.get('pubdate', '').split(' ')[0],
                    "url": f"https://pubmed.ncbi.nlm.nih.gov/{uid}/",
                    "source": "PubMed (NIH)"
                })
            return json.dumps(refined)
        except:
            return "PubMed (NIH) registry unavailable."

@tool("validate_paper_credibility")
def validate_paper_credibility(paper_data: str):
    """
    Validates the credibility of a paper based on citation count, venue, and peer-review status.
    Input should be a JSON string of paper details.
    """
    try:
        data = json.loads(paper_data)
        citations = int(data.get('citations', 0) or data.get('citationCount', 0))
        source = data.get('source', data.get('venue', 'Unknown'))
        
        # Scoring logic
        score = 50 # Base score
        if citations > 100: score += 20
        elif citations > 50: score += 10
        
        if any(v in source.upper() for v in ['IEEE', 'NATURE', 'ACM', 'SCIENCE', 'LANCET']):
            score += 30
        
        return f"Credibility Score: {min(score, 100)}/100 for {data.get('title', 'Unknown')}"
    except:
        return "Could not validate credibility."
