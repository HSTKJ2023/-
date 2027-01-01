#import <UIKit/UIKit.h>
#import <WebKit/WebKit.h>
#import <AVFoundation/AVFoundation.h>

@interface IsleController : UIViewController <WKScriptMessageHandler, WKNavigationDelegate>
@property (nonatomic,strong) WKWebView *game;
@property (nonatomic,strong) AVAudioPlayer *player;
@property (nonatomic,assign) NSInteger cue;
@property (nonatomic,assign) BOOL muted;
@property (nonatomic,assign) BOOL inactive;
@end

@implementation IsleController
- (BOOL)prefersStatusBarHidden { return YES; }
- (BOOL)prefersHomeIndicatorAutoHidden {return YES;}
- (UIRectEdge)preferredScreenEdgesDeferringSystemGestures {return UIRectEdgeBottom;}
- (UIInterfaceOrientationMask)supportedInterfaceOrientations {return UIInterfaceOrientationMaskLandscape;}
- (void)viewDidLoad {
    [super viewDidLoad];
    self.cue=-1;
    self.view.backgroundColor=[UIColor colorWithRed:.034 green:.065 blue:.12 alpha:1];
    WKWebViewConfiguration *config=[[WKWebViewConfiguration alloc] init];
    config.allowsInlineMediaPlayback=YES;
    NSUserDefaults *defaults=NSUserDefaults.standardUserDefaults;
    NSDictionary *saved=[defaults dictionaryForKey:@"islandSave"] ?: @{};
    NSData *json=[NSJSONSerialization dataWithJSONObject:saved options:0 error:nil];
    NSString *code=[@"window.isleSave=" stringByAppendingString:[[NSString alloc] initWithData:json encoding:NSUTF8StringEncoding]];
    WKUserScript *inject=[[WKUserScript alloc] initWithSource:code injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES];
    [config.userContentController addUserScript:inject];
    [config.userContentController addScriptMessageHandler:self name:@"stage"];
    self.game=[[WKWebView alloc] initWithFrame:self.view.bounds configuration:config];
    self.game.navigationDelegate=self;
    self.game.opaque=NO;
    self.game.backgroundColor=UIColor.clearColor;
    self.game.scrollView.backgroundColor=UIColor.clearColor;
    self.game.scrollView.scrollEnabled=NO;
    self.game.scrollView.bounces=NO;
    self.game.scrollView.contentInsetAdjustmentBehavior=UIScrollViewContentInsetAdjustmentNever;
    self.game.allowsLinkPreview=NO;
    [self.view addSubview:self.game];
    [AVAudioSession.sharedInstance setCategory:AVAudioSessionCategoryAmbient error:nil];
    NSURL *url=[NSBundle.mainBundle URLForResource:@"index" withExtension:@"html" subdirectory:@"Content"];
    [self.game loadFileURL:url allowingReadAccessToURL:[url URLByDeletingLastPathComponent]];
}
- (void)viewDidLayoutSubviews {
    [super viewDidLayoutSubviews];
    UIEdgeInsets inset=self.view.safeAreaInsets;
    CGFloat side=MAX(inset.left,inset.right);
    self.game.frame=UIEdgeInsetsInsetRect(self.view.bounds,UIEdgeInsetsMake(inset.top,side,MIN(10.0,inset.bottom),side));
}
- (void)webViewWebContentProcessDidTerminate:(WKWebView *)webView {
    [self.player pause];
    [webView reload];
}
- (void)refreshMusic {
    if (self.inactive || self.muted) { [self.player pause]; }
    else if (!self.player.isPlaying) { [self.player play]; }
}
- (void)changeActivity:(BOOL)active {
    self.inactive=!active;
    [self.game evaluateJavaScript:active?@"window.islePause && window.islePause(false)":@"window.islePause && window.islePause(true)" completionHandler:nil];
    [self refreshMusic];
}
- (void)userContentController:(WKUserContentController *)controller didReceiveScriptMessage:(WKScriptMessage *)message {
    if(!message.frameInfo.mainFrame || ![message.body isKindOfClass:NSDictionary.class]) return;
    NSDictionary *payload=message.body;
    if([payload[@"cue"] isKindOfClass:NSNumber.class]){
        NSInteger i=[payload[@"cue"] integerValue];
        if(i<0 || i>11) return;
        self.muted=[payload[@"muted"] boolValue];
        if(i!=self.cue || !self.player){
            self.cue=i;
            NSString *key=[NSString stringWithFormat:@"%02ld",(long)i];
            NSURL *url=[NSBundle.mainBundle URLForResource:key withExtension:@"wav" subdirectory:@"Music"];
            if(!url)return;
            [self.player stop];
            self.player=[[AVAudioPlayer alloc] initWithContentsOfURL:url error:nil];
            self.player.volume=.46;
            self.player.numberOfLoops=-1;
        }
        [self refreshMusic];
    }else{
        NSString *key=payload[@"key"],*value=payload[@"data"];
        if(![key isKindOfClass:NSString.class] || key.length>64 || ![value isKindOfClass:NSString.class] || value.length>65536)return;
        NSUserDefaults *d=NSUserDefaults.standardUserDefaults;
        NSMutableDictionary *saved=[[d dictionaryForKey:@"islandSave"] mutableCopy] ?: [NSMutableDictionary dictionary];
        saved[key]=value;
        [d setObject:saved forKey:@"islandSave"];
    }
}
@end

@interface IslandScene : UIResponder <UIWindowSceneDelegate>
@property (nonatomic,strong) UIWindow *window;
@end
@implementation IslandScene
- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session options:(UISceneConnectionOptions *)options {
    if(![scene isKindOfClass:UIWindowScene.class])return;
    self.window=[[UIWindow alloc] initWithWindowScene:(UIWindowScene *)scene];
    self.window.rootViewController=[IsleController new];
    [self.window makeKeyAndVisible];
}
- (void)sceneWillResignActive:(UIScene *)scene { [(IsleController *)self.window.rootViewController changeActivity:NO]; }
- (void)sceneDidBecomeActive:(UIScene *)scene { [(IsleController *)self.window.rootViewController changeActivity:YES]; }
@end

@interface IslandApp : UIResponder <UIApplicationDelegate>
@end
@implementation IslandApp
- (UISceneConfiguration *)application:(UIApplication *)app configurationForConnectingSceneSession:(UISceneSession *)session options:(UISceneConnectionOptions *)options {
    UISceneConfiguration *config=[[UISceneConfiguration alloc] initWithName:@"Play" sessionRole:session.role];
    config.delegateClass=IslandScene.class;
    return config;
}
@end
int main(int argc,char **argv) {
    @autoreleasepool {return UIApplicationMain(argc,argv,nil,NSStringFromClass(IslandApp.class));}
}
