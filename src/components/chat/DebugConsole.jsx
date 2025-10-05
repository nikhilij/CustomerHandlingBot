import React from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const DebugConsole = ({ showDebugConsole, setShowDebugConsole, debugLogs, setDebugLogs, addDebugLog }) => (
   <Dialog open={showDebugConsole} onOpenChange={setShowDebugConsole}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
         <DialogHeader>
            <DialogTitle>Debug Console - CopilotKit Actions</DialogTitle>
         </DialogHeader>
         <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto">
            <div className="flex gap-2 mb-2">
               <Button size="sm" onClick={() => setDebugLogs([])}>
                  Clear Logs
               </Button>
               <Button size="sm" onClick={() => addDebugLog("Test log entry", "info")}>
                  Test Log
               </Button>
            </div>
            {debugLogs.length === 0 ? (
               <p className="text-gray-500">No debug logs yet. Actions will appear here when triggered.</p>
            ) : (
               debugLogs.map((log, index) => (
                  <div
                     key={index}
                     className={`p-2 rounded text-sm font-mono ${
                        log.type === "success"
                           ? "bg-green-100 text-green-800"
                           : log.type === "error"
                             ? "bg-red-100 text-red-800"
                             : log.type === "warning"
                               ? "bg-yellow-100 text-yellow-800"
                               : "bg-gray-100 text-gray-800"
                     }`}
                  >
                     <span className="text-xs text-gray-500">[{log.time}]</span> {log.message}
                  </div>
               ))
            )}
         </div>
      </DialogContent>
   </Dialog>
);

export { DebugConsole };
