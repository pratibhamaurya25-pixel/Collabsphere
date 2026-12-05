import { Link } from "react-router-dom";

function ProjectCard({ project }) {
  return (
    <div className="project-card">
      <h3>{project.name}</h3>

      <p>{project.description}</p>

      <p>Team Members: {project.members?.length || 0}</p>

      <Link to={`/project/${project._id}`}>
        View Project
      </Link>
    </div>
  );
}

export default ProjectCard;