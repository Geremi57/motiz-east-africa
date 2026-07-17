import { createFileRoute } from "@tanstack/react-router";
import { API_URL } from "../../lib/api";
export const Route = createFileRoute("/admin/tutorials/$id")({
  loader: async ({ params }) => {
    const response = await fetch(
      `${API_URL}/admin/tutorials/${params.id}`,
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
        src={`${API_URL}/${tutorial.video_url}`}
      />
    </div>
  );
}