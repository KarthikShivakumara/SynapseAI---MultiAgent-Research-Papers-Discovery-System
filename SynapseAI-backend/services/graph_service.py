import json
import math

class GraphService:
    def __init__(self):
        pass

    def build_from_papers(self, papers):
        """
        Builds a logically connected neural graph.
        Shared authors act as bridges between different papers.
        """
        nodes = []
        edges = []
        author_map = {} # To track shared authors and their connections
        
        # 1. Neural Core
        nodes.append({
            "id": "core",
            "type": "input",
            "data": {"label": "SYNAPSE NEURAL HUB"},
            "position": {"x": 500, "y": 500}
        })
        
        radius = 400
        for i, paper in enumerate(papers):
            angle = (i / len(papers)) * 2 * math.pi if len(papers) > 0 else 0
            x = 500 + radius * math.cos(angle)
            y = 500 + radius * math.sin(angle)
            
            paper_id = f"paper_{i}"
            nodes.append({
                "id": paper_id,
                "type": "paper",
                "data": {
                    "label": paper['title'][:40] + "...",
                    "full_title": paper['title'],
                    "url": paper.get('url', 'https://arxiv.org')
                },
                "position": {"x": x, "y": y}
            })
            
            # Primary connection to Core
            edges.append({
                "id": f"e_core_{paper_id}",
                "source": "core",
                "target": paper_id,
                "animated": True,
                "label": "discovered"
            })
            
            # 2. Extract and Bridge Authors
            authors = paper.get('authors', [])
            for j, author_name in enumerate(authors):
                # Clean author name for ID
                a_id = f"author_{author_name.replace(' ', '_').lower()}"
                
                if a_id not in author_map:
                    # New author node
                    sub_angle = angle + ((j + 1) * 0.3)
                    ax = x + 180 * math.cos(sub_angle)
                    ay = y + 180 * math.sin(sub_angle)
                    
                    nodes.append({
                        "id": a_id,
                        "type": "author",
                        "data": {"label": author_name},
                        "position": {"x": ax, "y": ay}
                    })
                    author_map[a_id] = [paper_id]
                else:
                    # Shared author! Create a bridge
                    author_map[a_id].append(paper_id)
                    # Pull this author node towards the new paper for better visuals later
                    # (In a real force-directed graph this happens naturally)
                
                # Connect Paper to Author
                edges.append({
                    "id": f"e_{paper_id}_{a_id}",
                    "source": paper_id,
                    "target": a_id,
                    "animated": False
                })
                
        return {"nodes": nodes, "edges": edges}
