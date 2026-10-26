import Project from "./projects"

export default function ProjectDashboard () {
    return (
        <main className="flex flex-col">
            <section className="grid-cols-3">
                {Project.map((project) => (
                        <ProjectCard project={project}/> // pass the project 
                        // clicking the project card should only go into StoryIndexWorkspace, disregard projects for now
                ))}                
            </section>

        </main>
    )
}