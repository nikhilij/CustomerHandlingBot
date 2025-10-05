import React from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Terminal, Trash2, TestTube, AlertCircle, CheckCircle, AlertTriangle, Info } from "lucide-react";

const DebugConsole = ({ showDebugConsole, setShowDebugConsole, debugLogs, setDebugLogs, addDebugLog }) => {
   const getLogIcon = (type) => {
      switch (type) {
         case "success":
            return <CheckCircle className="w-4 h-4" />;
         case "error":
            return <AlertCircle className="w-4 h-4" />;
         case "warning":
            return <AlertTriangle className="w-4 h-4" />;
         default:
            return <Info className="w-4 h-4" />;
      }
   };

   return (
      <Dialog open={showDebugConsole} onOpenChange={setShowDebugConsole}>
         <DialogContent className="max-w-4xl max-h-[80vh]">
            <DialogHeader className="pb-2">
               <div className="flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-blue-600" />
                  <DialogTitle>Debug Console - CopilotKit Actions</DialogTitle>
                  <Badge variant="outline" className="ml-auto">
                     {debugLogs.length} {debugLogs.length === 1 ? "Log" : "Logs"}
                  </Badge>
               </div>
            </DialogHeader>
            <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto">
               <div className="flex gap-2 mb-2">
                  <Button
                     size="sm"
                     variant="destructive"
                     onClick={() => setDebugLogs([])}
                     disabled={debugLogs.length === 0}
                  >
                     <Trash2 className="w-4 h-4 mr-1" />
                     Clear Logs
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => addDebugLog("Test log entry", "info")}>
                     <TestTube className="w-4 h-4 mr-1" />
                     Test Log
                  </Button>
               </div>
               {debugLogs.length === 0 ? (
                  <Card className="border-dashed">
                     <CardContent className="p-8 text-center">
                        <Terminal className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                        <p className="text-gray-500">No debug logs yet. Actions will appear here when triggered.</p>
                     </CardContent>
                  </Card>
               ) : (
                  debugLogs.map((log, index) => (
                     <Card
                        key={index}
                        className={`border-l-4 ${
                           log.type === "success"
                              ? "border-l-green-500 bg-green-50"
                              : log.type === "error"
                                ? "border-l-red-500 bg-red-50"
                                : log.type === "warning"
                                  ? "border-l-yellow-500 bg-yellow-50"
                                  : "border-l-blue-500 bg-blue-50"
                        }`}
                     >
                        <CardContent className="p-3">
                           <div className="flex items-start gap-2">
                              <div
                                 className={`mt-0.5 ${
                                    log.type === "success"
                                       ? "text-green-600"
                                       : log.type === "error"
                                         ? "text-red-600"
                                         : log.type === "warning"
                                           ? "text-yellow-600"
                                           : "text-blue-600"
                                 }`}
                              >
                                 {getLogIcon(log.type)}
                              </div>
                              <div className="flex-1">
                                 <div className="flex items-center gap-2 mb-1">
                                    <Badge
                                       variant="outline"
                                       className={`text-xs ${
                                          log.type === "success"
                                             ? "border-green-300 text-green-700"
                                             : log.type === "error"
                                               ? "border-red-300 text-red-700"
                                               : log.type === "warning"
                                                 ? "border-yellow-300 text-yellow-700"
                                                 : "border-blue-300 text-blue-700"
                                       }`}
                                    >
                                       {log.type.toUpperCase()}
                                    </Badge>
                                    <span className="text-xs text-gray-500">{log.time}</span>
                                 </div>
                                 <p className="text-sm font-mono text-gray-800">{log.message}</p>
                              </div>
                           </div>
                        </CardContent>
                     </Card>
                  ))
               )}
            </div>
         </DialogContent>
      </Dialog>
   );
};

export { DebugConsole };
