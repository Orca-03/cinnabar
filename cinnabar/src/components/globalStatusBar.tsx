import { useStatusMessage } from "@/context/statusMessageContext";

export default function GlobalStatusBar() {
    
    const { message, clearMessage } = useStatusMessage();

    return (
        <div> 
            {message && (
            <div role={message.kind === "error" ? "alert" : "status"} className="flex items-center gap-2">
                <span className={message.kind === "error" ? "text-(color:--error-color)" : ""}>{message.text}</span>
                <button type="button" aria-label="Dismiss" onClick={clearMessage} className="cursor-pointer">×</button>
            </div>
            )}
        </div>
    )
}