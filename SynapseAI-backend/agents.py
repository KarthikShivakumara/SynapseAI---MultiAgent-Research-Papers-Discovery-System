import os
from crewai import Agent, Task, Crew, Process
from langchain_groq import ChatGroq
from tools.research_tools import ResearchTools, validate_paper_credibility
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# We'll use the LiteLLM format which is the most compatible with recent CrewAI versions
# Format: "groq/model_name"
llm_model = f"groq/llama-3.3-70b-versatile"

class ResearchAgents:
    def research_agent(self):
        return Agent(
            role='Senior Research Researcher',
            goal='Find the most relevant and high-quality research papers on {topic}',
            backstory="""You are an expert at scouring academic databases like arXiv and Semantic Scholar. 
            You know how to find the most impactful papers and filter through the noise.""",
            tools=[ResearchTools.search_arxiv, ResearchTools.search_semantic_scholar],
            llm=llm_model,
            verbose=True,
            allow_delegation=False
        )

    def validation_agent(self):
        return Agent(
            role='Scientific Validator',
            goal='Validate the credibility and impact of the found research papers',
            backstory="""You are a peer-reviewer with a sharp eye for detail. You evaluate papers 
            based on citation count, source credibility, and methodology quality.""",
            tools=[validate_paper_credibility],
            llm=llm_model,
            verbose=True
        )

    def analysis_agent(self):
        return Agent(
            role='Deep Analysis Specialist',
            goal='Extract methodology, datasets, and key results from the research papers',
            backstory="""You excel at reading complex academic papers and distilling them into 
            structured information like methods used and results achieved.""",
            llm=llm_model,
            verbose=True
        )

    def idea_generator_agent(self):
        return Agent(
            role='Innovation Catalyst',
            goal='Generate 5 innovative project ideas based on the research findings',
            backstory="""You are a visionary thinker who can see connections between research 
            and real-world applications. You generate creative and feasible project ideas.""",
            llm=llm_model,
            verbose=True
        )

    def feasibility_agent(self):
        return Agent(
            role='Strategic Feasibility Analyst',
            goal='Evaluate the feasibility of the generated project ideas',
            backstory="""You are a pragmatist who evaluates ideas based on technical complexity, 
            market potential, and estimated cost.""",
            llm=llm_model,
            verbose=True
        )

class ResearchTasks:
    def research_task(self, agent, topic):
        return Task(
            description=f"Search for top 5 research papers related to {topic}. Focus on recent and high-impact work.",
            expected_output="A list of 5 research papers with titles, abstracts, and metadata.",
            agent=agent
        )

    def validation_task(self, agent, context):
        return Task(
            description="Validate the credibility of the papers found by the research agent.",
            expected_output="A filtered list of validated papers with credibility scores.",
            context=[context],
            agent=agent
        )

    def analysis_task(self, agent, context):
        return Task(
            description="Perform a deep analysis of the validated papers to extract methods, datasets, and results.",
            expected_output="A detailed technical summary of each paper's methodology and findings.",
            context=[context],
            agent=agent
        )

    def idea_generation_task(self, agent, context):
        return Task(
            description="Based on the analysis, generate 5 innovative project ideas that solve real-world problems.",
            expected_output="5 detailed project ideas with title and description.",
            context=[context],
            agent=agent
        )

    def feasibility_task(self, agent, context):
        return Task(
            description="Evaluate the feasibility of each generated idea (Cost, Complexity, Market Potential).",
            expected_output="A JSON-formatted feasibility report for each idea including a final score.",
            context=[context],
            agent=agent
        )
