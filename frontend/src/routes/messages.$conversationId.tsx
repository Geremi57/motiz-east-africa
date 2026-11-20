import { createFileRoute } from "@tanstack/react-router";
import { ConversationView } from "@/components/messages/conversation-view";

export const Route = createFileRoute("/messages/$conversationId")({
  head: () => ({
    meta: [
      { title: "Conversation — MotiZ" },
      {
        name: "description",
        content: "A preview conversation in your MotiZ garage line.",
      },
      { property: "og:title", content: "MotiZ Messages" },
      {
        property: "og:description",
        content: "Keep the build, the meet and the parts run moving in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ConversationRoute,
});

function ConversationRoute() {
  const { conversationId } = Route.useParams();
  return <ConversationView conversationId={conversationId} />;
}
