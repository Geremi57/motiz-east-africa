import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { PlatformLayout } from "@/components/platform-layout";
import { ConversationList } from "@/components/messages/conversation-list";
import { MessagesPreviewProvider } from "@/components/messages/messages-context";
import { MessagingBackdrop } from "@/components/messages/messaging-backdrop";

export const Route = createFileRoute("/messages")({
  head: () => ({
    meta: [
      { title: "Messages — MotiZ" },
      {
        name: "description",
        content:
          "Your MotiZ garage line: conversations with East African drivers, mechanics, builders and parts people.",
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
  component: MessagesRoute,
});

function activeConversationId(pathname: string): string | undefined {
  if (!pathname.startsWith("/messages/")) return undefined;

  const segment = pathname.split("/")[2];
  if (!segment) return undefined;

  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function MessagesRoute() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const activeId = activeConversationId(pathname);

  return (
    <MessagesPreviewProvider>
      <PlatformLayout>
        <div className="relative h-[calc(100dvh-10.5rem)] overflow-hidden lg:h-dvh">
          <MessagingBackdrop />

          <div className="relative z-10 mx-auto flex h-full w-full max-w-[1500px] flex-col px-3 py-3 sm:px-4 md:px-6 md:py-4 lg:py-5">
            <div className="panel flex min-h-0 flex-1 overflow-hidden rounded-xl bg-card/95 shadow-panel backdrop-blur-[2px] lg:grid lg:grid-cols-[clamp(300px,26vw,370px)_minmax(0,1fr)]">
              <aside
                className={`min-h-0 flex-1 flex-col lg:flex lg:flex-none lg:border-r lg:border-border/80 ${
                  activeId ? "hidden lg:flex" : "flex"
                }`}
              >
                <ConversationList activeId={activeId} />
              </aside>

              <section
                className={`min-h-0 flex-1 flex-col ${
                  activeId ? "flex" : "hidden lg:flex"
                }`}
              >
                <Outlet />
              </section>
            </div>
          </div>
        </div>
      </PlatformLayout>
    </MessagesPreviewProvider>
  );
}
