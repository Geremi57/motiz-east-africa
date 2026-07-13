import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/tutorials/$id")({
  loader: async ({ params }) => {
    const response = await fetch(
      `http://localhost:8080/admin/tutorials/${params.id}`,
      {
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("Tutorial not found");
    }

    return {
      tutorial: await response.json(),
    };
  },

  component: RouteComponent,
});

function RouteComponent() {
  const { tutorial } = Route.useLoaderData();

  return (
    <div>
      <h1>{tutorial.title}</h1>

      <video
        controls
        className="w-full"
        src={`http://localhost:8080${tutorial.video_url}`}
      />
    </div>
  );
}