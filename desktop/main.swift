import Cocoa
import WebKit

final class Studio: NSObject, NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate {
    var window: NSWindow!
    var web: WKWebView!
    var server: Process?
    let root = Bundle.main.bundleURL.deletingLastPathComponent()
    let port = Int(ProcessInfo.processInfo.environment["BRAND_STUDIO_PORT"] ?? "4187") ?? 4187
    var url: URL { URL(string: "http://127.0.0.1:\(port)")! }

    func applicationDidFinishLaunching(_ notification: Notification) {
        let mainMenu = NSMenu()
        let appMenu = NSMenu()
        appMenu.addItem(withTitle:"About JustRight",action:#selector(NSApplication.orderFrontStandardAboutPanel(_:)),keyEquivalent:"")
        appMenu.addItem(withTitle:"Open in browser",action:#selector(external),keyEquivalent:"b").target = self
        appMenu.addItem(withTitle:"Quit JustRight",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        mainMenu.addItem(withTitle:"",action:nil,keyEquivalent:"").submenu = appMenu
        let edit = NSMenu(title:"Edit")
        for (name,key,act) in [("Undo","z","undo:"),("Redo","Z","redo:"),("Cut","x","cut:"),("Copy","c","copy:"),("Paste","v","paste:"),("Select All","a","selectAll:")] {
            edit.addItem(withTitle:name,action:NSSelectorFromString(act),keyEquivalent:key)
        }
        mainMenu.addItem(withTitle:"",action:nil,keyEquivalent:"").submenu = edit
        let view = NSMenu(title:"View")
        view.addItem(withTitle:"Reload",action:#selector(reload),keyEquivalent:"r").target = self
        view.addItem(withTitle:"Print",action:#selector(printPage),keyEquivalent:"p").target = self
        view.addItem(withTitle:"Close",action:#selector(NSWindow.performClose(_:)),keyEquivalent:"w")
        mainMenu.addItem(withTitle:"",action:nil,keyEquivalent:"").submenu = view
        NSApp.mainMenu = mainMenu
        let screen = NSScreen.main?.visibleFrame.size ?? NSSize(width:1280,height:850)
        let frame = NSRect(x:0,y:0,width:min(1420,screen.width*0.92),height:min(980,screen.height*0.9))
        window = NSWindow(contentRect:frame,styleMask:[.titled,.closable,.resizable,.miniaturizable],backing:.buffered,defer:false)
        window.minSize = NSSize(width:520,height:500)
        window.title = "JustRight  /  Brand Studio"
        window.isReleasedWhenClosed = false
        web = WKWebView(frame:frame)
        web.uiDelegate = self
        web.navigationDelegate = self
        window.contentView = web
        window.center()
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps:true)
        connect(0)
    }
    func connect(_ attempt:Int) {
        URLSession.shared.dataTask(with: url.appendingPathComponent("health")) { data,_,_ in
            DispatchQueue.main.async {
                if let data=data, String(decoding:data,as:UTF8.self)=="brand-studio-v1" {
                    self.web.load(URLRequest(url:self.url))
                    return
                }
                if attempt==0 {
                    let p=Process()
                    p.currentDirectoryURL=self.root
                    let home=FileManager.default.homeDirectoryForCurrentUser.path
                    var env=ProcessInfo.processInfo.environment
                    env["PATH"]="\(home)/.local/node/bin:\(home)/.local/bin:/opt/homebrew/bin:/usr/local/bin:/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS:"+(env["PATH"] ?? "/bin:/usr/bin")
                    p.environment=env
                    p.executableURL=URL(fileURLWithPath:"/usr/bin/env")
                    p.arguments=["node","server.mjs"]
                    do {try p.run();self.server=p} catch {self.message(error.localizedDescription);return}
                }
                if attempt>=30 {self.message("Could not start. Keep JustRight.app in the Studio folder beside server.mjs and check Node 22+ and port \(self.port).");return}
                DispatchQueue.main.asyncAfter(deadline:.now()+0.14){self.connect(attempt+1)}
            }
        }.resume()
    }
    func message(_ text:String){let box=NSAlert();box.messageText=text;box.runModal()}
    @objc func external(){NSWorkspace.shared.open(url)}
    @objc func reload(){web.reload()}
    @objc func printPage(){let op=web.printOperation(with:.shared);op.runModal(for:window,delegate:nil,didRun:nil,contextInfo:nil)}
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool{true}
    func applicationWillTerminate(_ notification:Notification){if server?.isRunning==true {server?.terminate()}}
    func webView(_ webView:WKWebView,runJavaScriptConfirmPanelWithMessage message:String,initiatedByFrame frame:WKFrameInfo,completionHandler:@escaping (Bool)->Void) {
        let alert=NSAlert();alert.messageText=message;alert.addButton(withTitle:"Continue");alert.addButton(withTitle:"Cancel")
        completionHandler(alert.runModal() == .alertFirstButtonReturn)
    }
    func webView(_ webView:WKWebView,runOpenPanelWith parameters:WKOpenPanelParameters,initiatedByFrame frame:WKFrameInfo,completionHandler:@escaping ([URL]?)->Void){
        let open=NSOpenPanel();open.allowedContentTypes=[.json];completionHandler(open.runModal() == .OK ? open.urls : nil)
    }
    func webView(_ webView:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void) {
        if action.shouldPerformDownload || action.request.url?.scheme == "blob" {decisionHandler(.download);return}
        guard let to=action.request.url else {decisionHandler(.cancel);return}
        decisionHandler((to.host == url.host && to.port==port || to.scheme=="about") ? .allow : .cancel)
    }
    func webView(_ webView:WKWebView,navigationAction:WKNavigationAction,didBecome download:WKDownload){download.delegate=self}
    func download(_ download:WKDownload,decideDestinationUsing response:URLResponse,suggestedFilename:String,completionHandler:@escaping (URL?)->Void){
        let save=NSSavePanel()
        save.nameFieldStringValue=suggestedFilename
        guard save.runModal() == .OK, let file=save.url else{completionHandler(nil);return}
        let tmp=file.deletingLastPathComponent().appendingPathComponent(".download-"+UUID().uuidString)
        destinations[ObjectIdentifier(download)]=(tmp,file)
        completionHandler(tmp)
    }
    var destinations:[ObjectIdentifier:(URL,URL)]=[:]
    func downloadDidFinish(_ download:WKDownload){
        guard let (tmp,file)=destinations.removeValue(forKey:ObjectIdentifier(download)) else{return}
        do{
            let fm=FileManager.default
            if fm.fileExists(atPath:file.path){_ = try fm.replaceItemAt(file,withItemAt:tmp)}else{try fm.moveItem(at:tmp,to:file)}
        }catch{message(error.localizedDescription)}
    }
    func download(_ download:WKDownload,didFailWithError error:Error,resumeData:Data?){
        if let (tmp,_)=destinations.removeValue(forKey:ObjectIdentifier(download)){try? FileManager.default.removeItem(at:tmp);message(error.localizedDescription)}
    }
}
let delegate = Studio()
let app=NSApplication.shared
app.delegate=delegate
app.setActivationPolicy(.regular)
app.run()
