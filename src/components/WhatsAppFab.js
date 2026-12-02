import { ChatIcon } from "./icons";

export default function WhatsAppFab({ href }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-24 right-4 z-50 flex h-14 w-14 items-center justify-center gap-2 rounded-full bg-leaf-600 text-white shadow-lg ring-4 ring-white active:bg-leaf-700 md:bottom-6 md:w-auto md:px-5"
    >
      <ChatIcon className="h-6 w-6" />
      <span className="hidden text-base font-bold md:inline">
        Chat on WhatsApp
      </span>
    </a>
  );
}
