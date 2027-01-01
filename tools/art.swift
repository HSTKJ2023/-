// Run from the repository root with swift tools/art.swift on macOS.
import AppKit

typealias F = CGFloat
let size = 1024
let colorSpace = CGColorSpaceCreateDeviceRGB()
let format = CGBitmapInfo.byteOrder32Big.rawValue | CGImageAlphaInfo.noneSkipLast.rawValue
guard let canvas = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8,
    bytesPerRow: size * 4, space: colorSpace, bitmapInfo: format) else {
    fatalError("RGB drawing context unavailable")
}
canvas.translateBy(x: 0, y: 1024)
canvas.scaleBy(x: 1, y: -1)
canvas.setLineCap(.round)
canvas.setLineJoin(.round)
let white = 0xfff9df
let gold = 0xffca52
let ink = 0x09152d
var seed: UInt32 = 93073
func rand(_ maxValue: F) -> F {
    seed = seed &* 1664525 &+ 1013904223
    return F(seed >> 8) * maxValue / 16777216
}
func rgb(_ hex: Int, _ a: F = 1) -> CGColor {
    CGColor(red: F((hex >> 16) & 255) / 255, green: F((hex >> 8) & 255) / 255,
        blue: F(hex & 255) / 255, alpha: a)
}
func scope(_ body: () -> Void) {
    canvas.saveGState()
    body()
    canvas.restoreGState()
}
func path(_ p: [F], _ close: Bool = true) {
    canvas.beginPath()
    canvas.move(to: CGPoint(x: p[0], y: p[1]))
    for i in stride(from: 2, to: p.count, by: 2) {
        canvas.addLine(to: CGPoint(x: p[i], y: p[i+1]))
    }
    if close { canvas.closePath() }
}
func poly(_ k: Int, _ p: [F], _ a: F = 1) {
    canvas.setFillColor(rgb(k,a))
    path(p)
    canvas.fillPath()
}
func line(_ k: Int, _ w: F, _ p: [F], _ a: F = 1) {
    canvas.setStrokeColor(rgb(k,a))
    canvas.setLineWidth(w)
    path(p,false)
    canvas.strokePath()
}
func curve(_ k: Int, _ w: F, _ p: [F], _ a: F = 1) {
    canvas.setStrokeColor(rgb(k,a))
    canvas.setLineWidth(w)
    canvas.beginPath()
    canvas.move(to: CGPoint(x:p[0],y:p[1]))
    canvas.addCurve(to: CGPoint(x:p[6],y:p[7]), control1: CGPoint(x:p[2],y:p[3]),
        control2: CGPoint(x:p[4],y:p[5]))
    canvas.strokePath()
}
func rect(_ k: Int, _ x: F, _ y: F, _ w: F, _ h: F, _ a: F = 1) {
    canvas.setFillColor(rgb(k,a))
    canvas.fill(CGRect(x:x,y:y,width:w,height:h))
}
func disc(_ k: Int, _ x: F, _ y: F, _ r: F, _ a: F = 1) {
    canvas.setFillColor(rgb(k,a))
    canvas.fillEllipse(in:CGRect(x:x-r,y:y-r,width:2*r,height:2*r))
}
func ring(_ k: Int, _ x: F, _ y: F, _ r: F, _ width: F, _ a: F = 1) {
    canvas.setStrokeColor(rgb(k,a))
    canvas.setLineWidth(width)
    canvas.strokeEllipse(in:CGRect(x:x-r,y:y-r,width:2*r,height:2*r))
}
func grad(_ colors: [Int], _ x: F, _ y: F, _ endX: F, _ endY: F) {
    let table = colors.map { rgb($0) } as CFArray
    let gradient = CGGradient(colorsSpace:colorSpace,colors:table,locations:nil)!
    canvas.drawLinearGradient(gradient,start:CGPoint(x:x,y:y),end:CGPoint(x:endX,y:endY),
        options:[.drawsBeforeStartLocation,.drawsAfterEndLocation])
}
func facet(_ colors: [Int], _ p: [F], _ y: F, _ endY: F) {
    scope {
        path(p)
        canvas.clip()
        grad(colors,0,y,0,endY)
    }
}
func glow(_ k: Int, _ x: F, _ y: F, _ r: F, _ a: F = 1) {
    let table = [rgb(k,a),rgb(k,a*0.45),rgb(k,0)] as CFArray
    let gradient = CGGradient(colorsSpace:colorSpace,colors:table,locations:nil)!
    let center = CGPoint(x:x,y:y)
    canvas.drawRadialGradient(gradient,startCenter:center,startRadius:0,
        endCenter:center,endRadius:r,options:[])
}
func star(_ k: Int, _ x: F, _ y: F, _ r: F) {
    scope {
        canvas.translateBy(x:x,y:y)
        canvas.scaleBy(x:r,y:r)
        poly(k,[0,-1,0.17,-0.16,0.83,0,0.17,0.17,0,1,-0.17,0.17,-0.83,0,-0.17,-0.16])
    }
}
func stars(_ count: Int, _ height: F) {
    for i in 0..<count {
        let x = rand(1024), y = rand(height)
        if i % 17 == 0 { star(white,x,y,6+rand(14)) }
        else { disc(white,x,y,0.6+rand(2.7),0.34+rand(0.63)) }
    }
}
func ridge(_ color: Int, _ y: F, _ spread: F) {
    var p: [F] = [-70,1050]
    for i in 0...19 { p += [F(i)*63-66,y-rand(spread)] }
    p += [1080,1050]
    poly(color,p)
}
func rim(_ k: Int, _ strength: F) {
    let colors = [rgb(k,0),rgb(k,strength)] as CFArray
    let g = CGGradient(colorsSpace:colorSpace,colors:colors,locations:nil)!
    let p = CGPoint(x:512,y:512)
    canvas.drawRadialGradient(g,startCenter:p,startRadius:370,endCenter:p,endRadius:734,options:[])
}
func ember() {
    grad([0x5d183d,0xe03929,0xff8530,0x942138],0,-40,460,842)
    glow(0xffb340,631,360,574)
    disc(0xffca65,605,386,328)
    disc(0xfff0a5,605,386,299)
    for _ in 0..<34 {
        let y = 200+rand(450)
        let x = rand(1270)-250
        poly(0xe85426,[x,y,x+rand(410),y-24,x+90,y+rand(19)],0.18)
    }
    ridge(0xdc502d,689,160)
    ridge(0x9c2433,784,218)
    ridge(0x5a1934,851,172)
    for _ in 0..<52 {
        let x = rand(1070), y = rand(862)
        line(gold,2+rand(4),[x,y,x-6-rand(50),y+rand(20)],0.66)
    }
    // Wind-tossed hair, the mask and the long coat.
    poly(ink,[468,266,396,156,299,147,348,179,258,185,218,212,336,194,274,226,397,211,445,287])
    disc(ink,409,222,48)
    line(0xf15326,12,[398,248,448,221])
    poly(ink,[379,476,403,360,355,383,378,331,334,355,393,266,476,230,549,252,591,300,613,375,580,352,593,402,564,430,532,452,518,498])
    poly(0x32243a,[393,289,473,245,545,258,578,296,520,279,448,331,459,296])
    poly(0xf57724,[497,237,553,248,592,295,612,362,574,305,562,285])
    poly(0xffb456,[515,362,572,339,562,368,531,373])
    poly(0x7b2b29,[544,353,573,339,565,362])
    poly(0x211831,[269,617,350,467,444,431,523,457,587,573,660,634,643,870,773,1050,-50,1050,-20,850,124,793])
    facet([0x14223a,0x090d25],[357,486,499,482,563,647,549,762,762,1036,116,1066,226,757],482,879)
    poly(0x412139,[345,506,276,689,153,842,113,848,289,613])
    poly(0x3a283e,[421,513,500,537,555,619,483,602,376,726])
    poly(0x080f24,[469,571,545,615,544,669,661,621,713,690,548,792,419,714])
    line(0xd45126,11,[525,494,581,569,595,639,660,616])
    for i in 0...3 {
        let x = 532+F(i)*29
        line(0x573146,7,[x,678,x+43,736])
    }
    poly(0x971d2e,[-20,314,86,337,170,409,276,412,395,391,515,442,447,517,267,453,112,512,23,505,121,469,167,441,78,416])
    facet([0xff722d,0xdd1221,0x8a1427],[-40,292,95,318,196,382,350,397,514,431,553,411,534,479,444,518,296,447,142,423,33,356],300,495)
    poly(0xff6025,[282,391,413,405,501,447,367,431])
    poly(0xec3323,[333,434,223,469,169,534,-22,585,92,567,26,608,201,549,275,484,427,468])
    // Split-tone katana with a star-bright tip.
    line(0x0a1327,35,[585,785,705,594])
    line(0xffb54e,8,[598,787,709,606])
    for j in 0..<5 {
        let x = 591+F(j)*14, y = 758-F(j)*22
        line(0xff6837,6,[x-5,y-15,x+13,y+13])
    }
    poly(white,[666,597,811,338,907,159,899,233,707,608])
    poly(0x859bb1,[666,597,811,338,907,159,777,431,690,608])
    line(0x46152a,35,[606,551,750,638])
    line(0xffae51,14,[606,542,750,629])
    poly(ink,[619,642,645,597,684,611,698,648,664,688,617,686])
    line(0xff7029,6,[637,617,681,634,678,651])
    glow(0xffd755,824,367,111,0.62)
    star(white,819,371,68)
    for _ in 0..<75 {
        let x = rand(1100), y = 744+rand(355)
        line(0xff7733,2+rand(8),[x,y,x+rand(49),y-rand(42)],0.72)
    }
    rim(0x450522,0.57)
}

func skywake() {
    grad([0x103681,0x058ed7,0x8deaff,0x16448b],230,0,758,1060)
    glow(white,796,196,421,0.73)
    for _ in 0..<21 {
        let x = rand(1300)-300, y = rand(1100)
        line(0xb8faff,1+rand(4),[x,y,x+160,y-260],0.37)
    }
    for i in 0..<33 {
        let x = rand(1160)-75
        let y: F = (i < 17 ? F(330) : F(876)) + rand(181) - x*0.28
        let r = 45+rand(92)
        disc(0xbef4ff,x,y,r,0.71)
        disc(0xedffff,x+7,y-15,r*0.86,0.8)
        disc(0x74c9eb,x-16,y+37,r*0.85,0.76)
    }
    scope {
        canvas.translateBy(x:517,y:494)
        canvas.rotate(by:0.525)
        for dir: F in [-1,1] {
            scope {
                canvas.scaleBy(x:dir,y:1)
                poly(0xd7ffff,[45,177,104,174,270,755,75,750],0.43)
                line(0xe9ffff,13,[68,196,152,717],0.94)
                line(white,6,[374,122,436,661],0.8)
                glow(0x13efff,72,332,147)
                poly(0x72ffff,[41,256,101,256,91,407,71,506,48,390])
                poly(white,[54,265,93,265,73,428])
                // Wing, canard and tail.
                facet([0x9db7d4,0xe7f8ff,0x81aacd],[35,-215,102,-133,374,122,378,184,78,121],-188,172)
                poly(0xf7ffff,[86,-138,364,117,373,138,157,-30])
                poly(0x204984,[79,42,298,86,364,162,101,105])
                poly(0xff8841,[184,-43,263,23,257,56,176,-10])
                poly(0x14335c,[371,34,395,129,378,193,364,117])
                line(white,5,[374,38,390,135])
                poly(0x152850,[26,-164,108,-64,135,115,100,265,21,280])
                poly(0x5786b2,[54,-130,111,-57,125,91,95,60])
                poly(0x183567,[59,111,235,244,237,292,56,238])
                poly(0x8bcaf4,[66,118,231,239,233,255,105,220])
                poly(0xf4faff,[72,76,165,209,178,298,100,243])
                poly(0x244b85,[83,110,147,211,166,271,124,229])
                line(0xff8935,11,[151,199,165,242])
                rect(ink,34,232,69,66)
                rect(0x6688a7,42,241,53,22)
                rect(0x44ffff,35,290,67,9)
                glow(0x3ac8ff,74,298,67)
                poly(white,[39,-236,162,-108,161,-85,36,-119])
                poly(0x376499,[53,-173,160,-95,148,-83,47,-109])
            }
        }
        facet([0xffffff,0xabcdef,0xefffff],[0,-455,-33,-355,-58,-198,-42,-104,-74,70,-38,221,0,287,41,221,67,74,41,-104,57,-185,37,-342],-392,224)
        poly(0x5287c0,[0,-447,39,-338,61,-182,42,-85,69,75,13,199,9,-298])
        poly(0xf7ffff,[0,-447,-31,-337,-54,-193,-23,-246])
        poly(0x11274b,[0,-294,35,-225,37,-117,0,-33,-39,-126,-33,-222])
        facet([0x7af3ff,0x1468a6,0x12264e],[0,-277,24,-224,28,-132,0,-59,-30,-131,-26,-225],-258,-102)
        line(white,7,[-12,-244,-21,-198,-20,-159])
        line(0x275584,7,[-28,-172,0,-187,30,-167])
        poly(0x154080,[0,-15,26,104,0,232,-26,104])
        line(white,5,[0,16,0,181])
        star(white,-24,-248,41)
        star(white,-365,117,40)
    }
    rim(0x07347d,0.56)
}
func tides() {
    grad([0x10214b,0x225e87,0xff986e,0x1a4569],0,0,0,768)
    stars(95,343)
    glow(0xffc871,609,328,445,0.85)
    disc(0xffdfa1,595,347,263)
    disc(0xffedbc,595,347,243)
    for _ in 0..<16 {
        let x = rand(1260)-250, y = 228+rand(280)
        line(0xffab89,3+rand(9),[x,y,x+rand(387),y-21],0.47)
    }
    ridge(0x5e4868,681,154)
    ridge(0x113953,751,141)
    rect(0x0c4d68,0,708,1024,341)
    for i in 0..<3 {
        let x = 725+F(i)*59, y = 215+F(i%2)*41
        line(ink,6,[x-24,y-8,x,y,x+16,y-19])
    }
    scope {
        canvas.translateBy(x:492,y:535)
        canvas.rotate(by:-0.112)
        line(ink,21,[-17,-410,-17,221])
        line(0xa35438,11,[-75,-316,-76,196])
        line(ink,9,[-16,-320,372,83])
        line(ink,7,[-67,-291,-306,139])
        poly(0xea373e,[-10,-400,-112,-433,-212,-402,-286,-410,-243,-373,-287,-352,-160,-350,-88,-378,-10,-349])
        poly(0xff8f42,[-14,-396,-105,-419,-225,-386,-98,-401,-25,-367])
        facet([0xffefc9,0xe79b51,0xb4452e],[-85,-271,-192,-163,-290,53,-174,36,-81,54],-262,67)
        poly(0xffda7c,[-95,-230,-200,-96,-153,18,-99,36])
        facet([0xffffef,0xffebb0,0xf68b4c],[-1,-316,178,-180,270,2,143,-30,2,15],-309,12)
        poly(0xf6b854,[80,-218,162,-147,237,-9,165,-49])
        poly(0x12878c,[16,-223,132,-133,183,-44,120,-59,14,-17])
        star(0xffedab,78,-103,60)
        facet([0xfff4c1,0xf2b462,0xd55a37],[-8,31,120,-12,291,29,260,114,15,112],0,118)
        line(ink,18,[-304,116,391,73])
        poly(0x0a213b,[-357,51,-219,91,273,79,410,7,326,197,202,264,-237,269,-314,185])
        poly(0x9d422c,[-324,82,-217,113,273,103,379,43,312,179,180,234,-237,245])
        poly(0x451f2e,[-307,121,301,153,266,202,-253,203])
        line(gold,14,[-351,59,-225,106,261,91,403,21])
        for i in 0...6 {
            let x = F(i)*78-224
            disc(ink,x,153,22)
            disc(gold,x,153,12)
        }
        star(white,395,19,57)
    }
    poly(0x12b8b6,[-10,717,167,794,406,838,644,804,856,672,941,523,917,459,1026,502,1092,1192,-3,1200])
    poly(0x0d6585,[-5,773,280,925,551,928,789,824,940,610,1051,561,1051,1097,-16,1097])
    curve(0xa4ffdd,31,[48,744,332,960,951,788,935,519])
    curve(white,20,[957,612,1011,479,897,377,831,527])
    curve(0x58e0d0,16,[-45,852,317,1072,793,954,976,717])
    for _ in 0..<72 {
        let x = rand(1140)
        let offset = x-F(400)
        let y: F = 780+rand(136)-0.0007*offset*offset
        disc(0xd8ffff,x,y,1+rand(9),0.85)
    }
    rim(0x031535,0.65)
}

func turret(_ x: F,_ y: F,_ scale: F) {
    scope {
        canvas.translateBy(x:x,y:y)
        canvas.scaleBy(x:scale,y:scale)
        rect(0xfbe5aa,-92,0,184,566)
        rect(0x7a9392,21,0,71,566)
        rect(0x41646b,62,0,30,566)
        for i in 1...13 {
            let h = F(i)*40
            line(0x875631,2,[-88,h,89,h],0.25)
        }
        for i in 0...2 {
            let y = 77+F(i)*158
            for j in [F(-48),F(20)] {
                rect(ink,j,y,19,53)
                disc(ink,j+9.5,y,9.5)
                rect(gold,j+3,y+7,4,39)
            }
        }
        rect(0x976138,-109,-20,218,44)
        rect(0xffd36d,-116,-23,232,18)
        facet([0x35ddd2,0x146965,0x104459],[-116,-22,-68,-82,0,-261,76,-73,116,-22],-206,-21)
        poly(0x5fd3b1,[-94,-32,-20,-206,-39,-41])
        poly(0x102f48,[0,-252,48,-24,116,-22,70,-90])
        line(gold,8,[-114,-21,0,-252,114,-21])
        line(gold,6,[0,-212,0,-306])
        disc(white,0,-257,15)
    }
}
func rampart() {
    grad([0x0c6d76,0x4dcbb3,0xffefae,0x339585],0,0,190,760)
    glow(0xffefac,383,417,650)
    disc(0xffedaa,441,417,303,0.79)
    for _ in 0..<27 {
        let x = rand(1180)-108, y = 194+rand(295)
        poly(0xfffbd3,[x,y,x+210,y-10,x+rand(430),y+19,x+45,y+34],0.5)
    }
    ridge(0x56a898,704,287)
    ridge(0x1c6b70,762,225)
    for x in [F(126),F(898)] { turret(x,638,0.54) }
    turret(512,405,1.01)
    // Gold-trimmed standard above the highest keep.
    line(0x3b3525,10,[512,196,512,68])
    disc(gold,512,67,14)
    poly(gold,[513,76,624,100,735,86,842,130,777,161,800,229,693,183,613,197,513,169])
    poly(0x066b61,[520,84,621,109,735,96,814,130,756,155,783,209,686,171,614,187,520,159])
    poly(0x143d49,[626,109,689,104,682,171,619,185])
    star(gold,570,131,38)
    turret(270,552,0.94)
    turret(754,552,0.94)
    facet([0xffeaaf,0xecbb69,0x565f52],[160,639,872,639,915,1000,128,998],638,964)
    for i in 0...9 {
        let x = 153+F(i)*75
        rect(0x845431,x,591,52,69)
        rect(0xffedbe,x,586,38,65)
        rect(gold,x-4,580,59,12)
    }
    rect(0x8d5736,145,645,736,22)
    rect(0xffdb80,141,642,744,9)
    for x in [F(223),F(708)] {
        poly(0x004b50,[x,666,x+93,666,x+93,823,x+46,873,x,823])
        line(gold,5,[x+9,669,x+9,817,x+46,854,x+84,817,x+84,669])
        star(gold,x+46,742,39)
    }
    // Gatehouse and crown crest.
    rect(0xb77f43,358,565,310,401)
    rect(0xffde93,370,552,266,404)
    rect(0x62452a,343,544,336,33)
    rect(gold,337,541,348,16)
    for i in 0...4 {
        let x = F(i)*69+347
        rect(0xe4a553,x,488,54,53)
        rect(white,x,486,38,55)
        rect(gold,x-4,482,62,10)
    }
    disc(0x70452c,512,809,110)
    rect(0x70452c,402,804,220,176)
    disc(ink,512,808,89)
    rect(ink,423,807,178,166)
    glow(0x52ebd2,512,877,111,0.72)
    poly(gold,[512,549,610,593,586,695,512,754,436,695,416,593])
    poly(0x00625c,[512,567,593,602,572,685,512,736,451,685,433,602])
    poly(0x168b73,[512,569,512,736,451,685,433,602])
    star(0xffec91,512,649,78)
    star(white,359,555,54)
    poly(0x10454b,[-18,718,256,887,348,856,513,967,766,892,1046,710,1068,1059,-18,1059])
    for i in 0...6 {
        let w = 102+F(i)*27, y = 879+F(i)*25
        rect(0x76968a,512-w,y,w*2,32)
        rect(0xe6daa4,512-w,y,w*2,9)
    }
    for j in 0..<16 {
        let x = j % 2 == 0 ? rand(295) : 756+rand(265)
        let y = rand(159)+700
        let k = j < 9 ? 0x0b6258 : 0x063546
        poly(k,[x,y,x-48,y+120,x-27,y+111,x-95,y+226,x-60,y+221,x-111,y+334,x+93,y+313,x+42,y+207,x+79,y+234,x+29,y+107,x+53,y+134])
    }
    rim(0x052d45,0.67)
}
func lumen() {
    grad([0x130c40,0x522489,0xbc61bb,0x332370],120,0,513,927)
    glow(0xf45dd7,630,322,419,0.5)
    glow(0x5876ff,70,470,424,0.69)
    stars(174,688)
    for i in 0..<3 {
        ring(0xffd7ab,512,520,317+F(i)*28,2,0.47)
    }
    glow(0xffca6d,746,210,172,0.72)
    disc(0xffefbb,749,207,96)
    disc(0x632894,781,176,88)
    star(white,769,201,32)
    line(0xb39cff,3,[42,311,139,198,231,210,289,105,377,169])
    for (x,y) in [(139,198),(231,210),(289,105),(377,169)] {
        star(white,F(x),F(y),24)
    }
    ridge(0x372363,790,237)
    ridge(0x211d50,866,210)
    // The lookout and its tilted brass telescope.
    for dir: F in [-1,1] {
        scope {
            canvas.translateBy(x:512,y:0)
            canvas.scaleBy(x:dir,y:1)
            disc(0x191940,362,675,106)
            ring(0xdda161,362,675,110,6)
            rect(0x191639,252,671,237,348)
            rect(0xe6a467,235,671,262,12)
            line(ink,46,[351,616,235,512])
            line(0xb97abd,10,[361,586,261,499])
            line(0xffd690,12,[248,484,211,531])
            for i in 0..<4 {
                let x = F(i)*48+288
                rect(gold,x,731,11,56)
                glow(0xff91ca,x,743,30,0.6)
            }
        }
    }
    poly(0x100e30,[0,806,329,884,614,803,1024,893,1024,1024,0,1024])
    // Celestial lantern.
    ring(gold,512,230,62,19)
    ring(0xffffda,512,230,71,4)
    poly(0x271440,[512,221,598,284,767,383,706,776,512,891,318,776,257,383])
    facet([0x482684,0xc054be,0x453d9f],[283,404,742,404,681,732,512,803,341,732],386,767)
    glow(0xffbf41,512,564,264)
    ring(white,512,565,138,4,0.73)
    ring(gold,512,565,161,3,0.72)
    for i in 0..<12 {
        let angle = F(i)*F.pi/6
        let x = 512+161*cos(angle), y = 565+161*sin(angle)
        star(white,x,y,13)
    }
    for dir: F in [-1,1] {
        scope {
            canvas.translateBy(x:512,y:0)
            canvas.scaleBy(x:dir,y:1)
            poly(0x7b3f49,[178,401,244,390,190,748,144,763])
            line(gold,11,[225,390,174,748])
            line(white,6,[179,398,144,753])
            line(0xffd98b,14,[3,231,232,381])
            line(0x713345,32,[3,248,218,387])
            line(0xfeb65c,24,[2,840,209,738])
            line(white,4,[15,806,175,736])
        }
    }
    facet([0x9663b2,0x241849],[512,245,749,380,275,380],251,380)
    poly(0x452560,[512,269,403,373,612,373])
    line(0xfab755,31,[254,393,770,393])
    line(white,8,[253,381,771,381])
    star(gold,512,325,62)
    scope {
        canvas.translateBy(x:512,y:565)
        canvas.rotate(by:F.pi/4)
        star(0xffb346,0,0,136)
    }
    star(white,512,565,179)
    glow(white,512,565,79)
    disc(0xffffff,512,565,25)
    star(white,729,397,42)
    rect(0x8e4852,306,819,412,70)
    rect(0x34204f,288,851,448,56)
    rect(gold,289,844,446,11)
    for _ in 0..<42 {
        let x = rand(1032), y = 858+rand(175)
        disc(0x8457b3,x,y,2+rand(6),0.65)
    }
    rim(0x130323,0.58)
}

// Use a packed 24-bit bitmap to discard the drawing context's unused byte.
let output = URL(fileURLWithPath:FileManager.default.currentDirectoryPath).appendingPathComponent("Art")
func exportIcon(_ name: String, _ draw: () -> Void) throws {
    scope(draw)
    canvas.flush()
    guard let data = canvas.data,
          let bitmap = NSBitmapImageRep(bitmapDataPlanes:nil, pixelsWide:size, pixelsHigh:size,
            bitsPerSample:8, samplesPerPixel:3, hasAlpha:false, isPlanar:false,
            colorSpaceName:.deviceRGB, bytesPerRow:size*3, bitsPerPixel:24),
          let bytes = bitmap.bitmapData else { throw NSError(domain:"IconBitmap",code:1) }
    let src = data.assumingMemoryBound(to:UInt8.self)
    for y in 0..<size {
        var srcOffset = y*canvas.bytesPerRow
        var dstOffset = y*bitmap.bytesPerRow
        for _ in 0..<size {
            bytes[dstOffset] = src[srcOffset]
            bytes[dstOffset+1] = src[srcOffset+1]
            bytes[dstOffset+2] = src[srcOffset+2]
            dstOffset += 3
            srcOffset += 4
        }
    }
    guard let png = bitmap.representation(using:.png,properties:[:]), png.count > 26,
          png[25] == 2 else { throw NSError(domain:"IconRGB",code:2) }
    try png.write(to:output.appendingPathComponent(name+".png"), options:.atomic)
    print("Art/"+name+".png")
}
do {
    try FileManager.default.createDirectory(at:output,withIntermediateDirectories:true,attributes:nil)
    try exportIcon("Ember",ember)
    try exportIcon("Skywake",skywake)
    try exportIcon("Tides",tides)
    try exportIcon("Rampart",rampart)
    try exportIcon("Lumen",lumen)
} catch {
    fatalError("Artwork generation failed: \(error)")
}
