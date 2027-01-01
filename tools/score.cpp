// Five Isles: deterministic offline score renderer. C++17, no sample assets.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <map>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>

namespace score {
using namespace std;
constexpr int sr = 44100;
constexpr double tau = 6.2831853071795864769;
constexpr int mask = 16383;
array<float, mask+1> sine{};
inline float osc(double cycle) {
    return sine[static_cast<unsigned>(static_cast<int>(cycle*(mask+1))) & mask];
}
struct Random {
    uint32_t state;
    double next() {
        state ^= state << 13; state ^= state >> 17; state ^= state << 5;
        return state * (1.0 / 4294967296.0);
    }
    double signedUnit() { return 2.0 * next() - 1.0; }
};
enum Voice { Felt, Koto, Flute, Strings, Horn, Bass, Glass, Reed, Lead, Haze,
             Lute, Chime, Kick, Snare, Hat, Wood, Cymbal, Taiko };
const char *const genres[] = {"Ash", "Sky", "Tide", "Banner", "Stars"};
constexpr int bpm[5][12] = {
    {82, 96, 101, 90, 112, 87, 119, 93, 105, 121, 99, 130},
    {124, 142, 149, 135, 155, 138, 152, 160, 146, 154, 150, 164},
    {81, 107, 114, 94, 99, 121, 87, 116, 104, 109, 95, 124},
    {88, 100, 95, 107, 118, 89, 115, 103, 124, 98, 110, 132},
    {67, 74, 83, 71, 79, 92, 76, 88, 81, 69, 85, 101}
};
// Short, original opening phrases in diatonic scale degrees. Each row belongs
// to one track, independent of transposition, mode, articulation and meter.
constexpr int hook[12][12] = {
    {4,6,7,9,8,7,4,2,4,5,4,0},
    {0,2,4,7,6,4,5,7,9,8,6,4},
    {7,9,11,8,6,4,6,5,2,3,4,7},
    {2,1,2,4,0,-1,2,4,5,4,2,1},
    {4,7,6,4,9,7,6,2,4,6,7,9},
    {9,8,4,5,7,6,4,2,0,2,4,3},
    {0,0,4,5,7,9,11,9,7,5,2,4},
    {4,5,6,9,6,4,2,0,1,3,5,4},
    {2,4,6,4,0,1,4,7,8,9,7,4},
    {7,2,4,5,7,9,6,7,4,3,1,2},
    {5,4,2,7,9,12,11,9,8,7,4,6},
    {0,4,0,5,4,7,8,11,9,7,6,4}
};
// Chord roots. Columns 0-7 are the main theme and 8-15 the contrasting theme.
constexpr int changes[5][16] = {
    {0,5,3,0,2,3,4,0, 3,4,5,2,3,1,4,0},
    {0,4,5,3,0,2,3,4, 5,3,0,4,1,3,5,4},
    {0,3,0,4,5,3,4,0, 5,2,3,0,1,3,4,0},
    {0,0,5,3,2,5,4,0, 2,6,3,0,5,3,4,0},
    {0,2,5,1,3,0,4,0, 3,6,2,5,1,5,4,0}
};
constexpr int modes[][7] = {
    {0,2,3,5,7,8,10}, {0,2,4,5,7,9,11}, {0,2,3,5,7,9,10},
    {0,2,4,5,7,9,10}, {0,2,3,5,7,8,11}, {0,2,4,6,7,9,11}
};
constexpr int keys[12] = {2,7,0,5,9,3,10,4,8,1,6,11};
constexpr int modesByGame[5][12] = {
    {0,2,0,0,2,0,0,2,0,2,0,0},
    {1,1,3,2,1,2,1,3,1,0,1,2},
    {3,1,2,1,3,1,2,1,3,1,2,0},
    {0,2,0,0,2,0,4,0,2,0,2,4},
    {5,2,1,0,5,2,1,5,2,0,5,4}
};
struct Frame { float l=0, r=0; };
struct Bank {
    map<int,vector<float>> samples;
    const vector<float>& get(int voice, int key) {
        auto& v = samples[voice*128+key];
        if (!v.empty()) return v;
        Random rng{static_cast<uint32_t>(3242581+key*283+voice*137)};
        const bool drum = voice>=Kick;
        const double hz=440.0*exp2((key-69)/12.0);
        const double seconds=drum?(voice==Cymbal?2.6:1.35):5.8;
        v.resize(static_cast<size_t>(seconds*sr));
        double air=0,tone=0,prev=0,ring=1,hit=1,attack=1;
        double rise=.007, decay=.03;
        switch (voice) {
            case Felt: decay=1.16; rise=.003; break;
            case Koto: decay=1.9; rise=.002; break;
            case Lute: decay=1.65; rise=.003; break;
            case Flute: rise=.039; break;
            case Strings: rise=.135; break;
            case Horn: rise=.053; break;
            case Bass: rise=.012; decay=.34; break;
            case Glass: decay=1.03; rise=.006; break;
            case Reed: rise=.024; break;
            case Lead: rise=.016; decay=.16; break;
            case Haze: rise=.28; break;
            case Chime: rise=.004; decay=.86; break;
            case Kick: rise=.0015; decay=9; break;
            case Taiko: rise=.0023; decay=4.9; break;
            case Snare: rise=.001; decay=13; break;
            case Hat: rise=.0007; decay=35; break;
            case Wood: rise=.0012; decay=16; break;
            case Cymbal: rise=.007; decay=2.6; break;
        }
        const double slow=exp(-decay/sr), fast=exp(-7.0/sr), onset=exp(-3.0/(rise*sr));
        for(size_t n=0;n<v.size();n++) {
            double t=n/double(sr),p=t*hz;
            const double noise=rng.signedUnit();
            air+=.09*(noise-air);
            const double high=noise-prev; prev=noise;
            const double breathe=(1-hit)*osc(5.1*t+key*.031);
            double x=0;
            switch(voice) {
                case Felt:
                    x=.64*osc(p)+.15*osc(p*1.0021)+.21*osc(p*2.002)
                      +(.15+.16*hit)*osc(p*3.005)+.12*hit*osc(p*4.014);
                    break;
                case Koto:
                    p+=.54*(1-hit);
                    x=.63*osc(p)+.30*osc(2.004*p)+.20*osc(3.01*p)+.12*hit*osc(5.03*p)
                      +.075*hit*osc(p*6.05)+.11*hit*air;
                    break;
                case Lute:
                    x=.50*osc(p)+.27*osc(p*1.0035)+.23*osc(2*p)
                      +.13*osc(3.007*p)+hit*(.13*osc(4.01*p)+.1*air);
                    break;
                case Flute:
                    p+=.046*breathe+.003*air;
                    x=(.79*osc(p)+.133*osc(2*p)+.052*osc(3*p)+.09*air)*(.94+.06*breathe);
                    break;
                case Strings:
                    p+=.042*breathe;
                    x=.34*osc(p)+.27*osc(.9968*p)+.26*osc(1.0044*p)
                      +.22*osc(2*p)+.11*osc(3.006*p)+.078*osc(3.99*p)+.02*air;
                    break;
                case Horn:
                    p-=.27*hit;
                    x=.61*osc(p)+.27*osc(2*p)+(.16-.08*hit)*osc(3*p)+.08*osc(4*p)
                      +.047*osc(5*p)+.18*osc(p*.997);
                    break;
                case Bass:
                    x=.82*osc(p+.044*hit*osc(p))+.19*osc(2*p)+.087*hit*osc(3*p);
                    break;
                case Glass:
                    x=.72*osc(p+.12*hit*osc(2.013*p))+.19*osc(2.01*p)+.09*osc(3.98*p);
                    break;
                case Reed:
                    p+=.039*breathe;
                    x=.72*osc(p)+.21*osc(3*p)+.105*osc(5*p)+.08*osc(p*2);
                    break;
                case Lead:
                    p+=.029*breathe;
                    x=.45*osc(p+.07*osc(2*p))+.22*osc(.995*p)+.23*osc(1.005*p)
                      +.19*osc(2*p)+.087*osc(3*p);
                    break;
                case Haze:
                    x=.42*osc(p+.08*osc(.51*t))+.35*osc(.997*p)+.27*osc(p*1.003)
                      +.11*osc(2.001*p);
                    break;
                case Chime:
                    x=.73*osc(p)+.14*osc(2.01*p)+.11*osc(3.96*p)+.065*hit*osc(5.44*p);
                    break;
                case Kick:
                    x=osc(p+2.0*(1-hit*hit*hit*hit))+.17*hit*air;
                    break;
                case Taiko:
                    p+=.91*(1-hit*hit);
                    x=.75*osc(p)+.28*osc(1.47*p)+.18*osc(2.06*p)+.32*hit*air;
                    break;
                case Snare:
                    x=.36*osc(p+.45*(1-hit*hit))+.22*osc(1.42*p)+.62*noise+.46*air;
                    break;
                case Hat:
                    x=.38*high+.22*noise+.115*osc(8.25*p)+.079*osc(12.72*p);
                    break;
                case Wood:
                    x=.74*osc(p)+.31*osc(1.524*p)+.15*hit*noise;
                    break;
                case Cymbal:
                    x=.43*high+.27*noise+.12*osc(8.43*p)*osc(4.21*p);
                    break;
            }
            // Tame the high register and give noise transients a softer edge.
            tone+=(drum?.47:.63)*(x-tone);
            v[n]=static_cast<float>(tone*ring*(1-attack));
            ring*=slow; hit*=fast; attack*=onset;
        }
        return v;
    }
};

struct Echo {
    vector<float> line;
    int pos=0;
    float last=0;
    explicit Echo(int count):line(count,0.0f){}
    float tap(float x, float gain, float smooth) {
        float y=line[pos];
        last+=smooth*(y-last);
        line[pos]=x+last*gain;
        if(++pos==int(line.size())) pos=0;
        return y;
    }
};
struct Song {
    Bank& bank;
    int game,track,meter,bars,mode,key;
    double beat,spb;
    Random rng;
    vector<Frame> mix;
    Song(Bank& b,int gameId,int trackId):
        bank(b),game(gameId),track(trackId),meter(game==2?3:game==4&&track%3==1?5:4),
        bars(int(lround(235.*bpm[game][track]/(meter*240.)))*4),
        mode(modesByGame[game][track]),key(54+(keys[track]+game*5+6)%12),
        beat(60./bpm[game][track]),spb(beat*sr),rng{uint32_t(389113+track*271+game*891)} {
        mix.resize(size_t(llround(bars*meter*spb)));
    }
    int pitch(int degree) const {
        int d=degree+70;
        return key+(d/7-10)*12+modes[mode][d%7];
    }
    void event(int voice,int midi,double start,double length,double velocity,double pan) {
        midi=clamp(midi,26,94);
        if(velocity<=0) return;
        auto& source=bank.get(voice,midi);
        double shift=(voice>=Kick?.0017:.008)*rng.signedUnit();
        int i=max(0,int(lround(start*spb+shift*sr)));
        if(i>=int(mix.size())) return;
        double tail=voice==Haze||voice==Strings?.58:
            voice==Koto||voice==Chime||voice==Glass||voice==Felt?.42:
            voice==Bass?.067:voice>=Kick?.08:.14;
        int gate=int(length*spb),release=int(tail*sr);
        int stop=min({gate+release,int(source.size()),int(mix.size())-i});
        gate=min(gate,max(0,stop-200));
        float rate=1.f/max(1,stop-gate);
        pan=clamp(pan+.045*rng.signedUnit(),-.95,.95);
        double gain=velocity*(1.+.068*rng.signedUnit());
        float l=float(gain*sqrt(.5-.5*pan)), r=float(gain*sqrt(.5+.5*pan));
        const float* in=source.data(); Frame* out=mix.data()+i;
        for(int j=0;j<gate;j++) {
            float x=in[j];out[j].l+=l*x;out[j].r+=r*x;
        }
        for(int j=gate;j<stop;j++) {
            float fade=(stop-j)*rate,x=in[j]*fade*fade;
            out[j].l+=l*x;out[j].r+=r*x;
        }
    }
    // Tonal foreground follows the melodic scale. The accompaniment retains
    // its complete triads, including the tones omitted from the bamboo flute.
    int melodyNote(int degree) const {
        if(game==0) {
            int i=(degree+70)%7;
            if(i==1) ++degree;
            if(i==5) --degree;
        }
        return pitch(degree);
    }
    void scoreBar(int bar);
    void render(const string& name) {
        for(int bar=0;bar<bars;bar++) scoreBar(bar);
        // Dotted delay feeds two decorrelated pairs of damped room reflections.
        Echo dl(int(spb*.75)),dr(int(spb*.751)+239);
        Echo leftA(2063),leftB(3527),rightA(2459),rightB(3271);
        const float send=game==4?.225f:game==1?.145f:.118f, room=game==4?.76f:.64f;
        float dcL=0,dcR=0,oldL=0,oldR=0;
        double energy=0;
        const size_t frames=mix.size();
        for(size_t i=0;i<frames;i++) {
            auto& v=mix[i];
            float a=v.l,b=v.r;
            float ping=dl.tap(b,.32f,.39f),pong=dr.tap(a,.32f,.39f);
            float u=a+ping*send,vv=b+pong*send;
            float l=u+.109f*leftA.tap(u+.35f*vv,room,.31f)
                     +.085f*leftB.tap(vv,-room,.37f);
            float r=vv+.109f*rightA.tap(vv+.35f*u,room,.31f)
                     +.085f*rightB.tap(u,-room,.37f);
            dcL+=.0028f*(l-dcL);dcR+=.0028f*(r-dcR);
            oldL+=.78f*(l-dcL-oldL);oldR+=.78f*(r-dcR-oldR);
            float fade=min({1.f,float(i)/(.75f*sr),float(frames-1-i)/(2.95f*sr)});
            v.l=oldL*fade;v.r=oldR*fade;
            energy+=v.l*v.l+v.r*v.r;
        }
        if(!isfinite(energy)||energy<1.) throw runtime_error("Empty mix");
        float gain=float(.142/sqrt(energy/(2.*frames)));
        ofstream file(name,ios::binary);
        if(!file) throw runtime_error("Cannot open "+name);
        auto word=[&](uint32_t n,int bytes){
            for(int j=0;j<bytes;j++) file.put(char((n>>(8*j))&255));
        };
        uint32_t dataBytes=uint32_t(frames*4);
        file.write("RIFF",4);word(dataBytes+36,4);file.write("WAVEfmt ",8);
        word(16,4);word(1,2);word(2,2);word(sr,4);word(sr*4,4);
        word(4,2);word(16,2);file.write("data",4);word(dataBytes,4);
        // Native-endian stores are safe on the target arm64 and x86_64 Macs.
        array<int16_t,8192> block{};
        auto limit=[&](float x)->int16_t {
            float w=x*gain;
            return int16_t((32000.f*w)/sqrtf(1.f+w*w));
        };
        for(size_t i=0;i<frames;i+=block.size()/2) {
            size_t n=min(block.size()/2,frames-i);
            for(size_t j=0;j<n;j++) {
                block[j*2]=limit(mix[i+j].l);
                block[j*2+1]=limit(mix[i+j].r);
            }
            file.write(reinterpret_cast<const char*>(block.data()),streamsize(n*4));
        }
        file.close();
        if(!file) throw runtime_error("Could not write "+name);
        cout<<genres[game]<<" "<<name<<": "<<bars<<" bars, "<<bpm[game][track]
            <<" bpm, "<<frames/double(sr)<<" s"<<endl;
    }
};

void Song::scoreBar(int bar) {
    int group=bar/4,total=bars/4,j=bar%4;
    bool opening=group==0,ending=group==total-1,finalBar=bar==bars-1;
    int part=opening?0:ending?7:min(7,8*(group-1)/(total-2));
    bool verseB=part==3||part==4,soft=opening||part==5||ending;
    bool full=!soft&&(part==2||part==3||part>=6||track==11);
    bool learn=part==0||part==1,fill=j==3&&!soft&&!finalBar;
    constexpr double dynamics[8]={.72,.84,.95,1,.85,.68,.96,1.04};
    double intensity=opening?.59+.07*j:ending?1.-.155*j:dynamics[part];
    if(track==0&&!full) intensity*=.91;
    int cycle=(bar+(track%4)*2+(verseB?3:0))%8;
    int root=changes[game][cycle+(verseB?8:0)];
    if(j==0&&(opening||group==1||part==6)) root=0;
    if(j==3) root=group%2?4:0;
    if(ending) root=(j==0?3:j==1?4:0);
    double t=bar*meter;
    int bass=pitch(root)-24;
    while(bass>47) bass-=12;
    int beatCount=meter*4;
    double panFlip=(group%2==0?1.:-1.);
    auto add=[&](int voice,int midi,double offset,double duration,double volume,double pan=0.) {
        event(voice,midi,t+offset,duration,volume*intensity,pan);
    };
    auto perc=[&](int voice,int midi,double offset,double volume,double pan=0.) {
        add(voice,midi,offset,(voice==Cymbal?2.46:voice==Taiko?1.16:.66)/beat,volume,pan);
    };
    auto fold=[](int note,int lo) {
        while(note<lo) note+=12;
        while(note>=lo+12) note-=12;
        return note;
    };
    if(!finalBar) {
        int harmonic=game==1||game==4||game==0?Haze:Strings;
        int tones=(game==4||verseB)&&j!=3?4:3;
        for(int a=0;a<tones;a++) {
            int d=root+2*a;
            if(game==0&&a==1&&group%3==0) d=root+7;
            if(game==4&&a==3&&group%2==0) d=root+8;
            int note=fold(pitch(d),47+a*4);
            add(harmonic,note,.02*a,meter-.09,.126-.012*a,(a%2?-.53:.49)*panFlip);
            if(full&&a<2&&part!=2)
                add(game==3?Horn:Strings,note+12,.014*a,meter*.77,.061,-.28*panFlip);
        }
    } else {
        add(game==3?Horn:Haze,key-12,0,meter,.28,-.26);
        add(Strings,key+7,0,meter,.24,.34);
        add(game==0?Koto:game==1?Glass:Felt,key+12,.045,meter,.40,.07);
        add(Bass,key-24,0,meter,.34);
        return;
    }
    if(game==0) {
        // A slow open fifth and plucked replies, punctuated by low drum strokes.
        add(Bass,bass,0,2.8,.295);
        if(!soft) add(Lute,bass+7,2.5,1.17,.21,-.28);
        int a[]={0,4,7,9,7,4,2,4};
        for(int n=0;n<8;n++) {
            if((soft&&n%3==1)||(j%2==1&&n==2)||(!full&&n==5)) continue;
            int d=root+a[(n+(group%3==1?3:0))%8];
            add(Koto,fold(pitch(d),n%3?56:47),n*.5+.013*(n%2),.91,
                n==0?.33:n%2?.17:.235,.38*panFlip);
        }
        if((group+j)%3==0)
            for(int a=0;a<5;a++) add(Koto,melodyNote(a*2)+7,.046*a+3.54,.42,.119+.016*a,-.5);
        if(!soft||j==3) {
            perc(Taiko,36,0,.49);
            if(full||j==2) perc(Taiko,42,2.5,.31,.28);
            if(j==1||full) perc(Wood,75,1.5,.115,-.43);
            if(full) perc(Wood,72,3,.128,.46);
            if(fill) for(int a=0;a<4;a++) perc(Taiko,45-a*2,3+a*.25,.13+.075*a,.21-a*.15);
        }
    } else if(game==1) {
        // Side-stepping octaves and a two-note response to the offbeat bass.
        for(int n=0;n<8;n++) {
            bool on=n%2==0;
            if((soft&&!on)||(part==0&&n==3)) continue;
            add(Bass,bass+(n==5?7:!on&&n%4==3?12:0),.5*n,.39,on?.33:.24);
            if(!on&&(!soft||j%2))
                for(int a=0;a<2;a++) add(Lead,fold(pitch(root+2*a),53+4*a),.5*n,.17,.105,
                                            a==1?.46:-.39);
        }
        int idx[]={0,2,4,7,9,7,4,2};
        for(int k=0;k<16;k++) {
            if(soft&&k%4!=0) continue;
            if(!full&&k%2==1) continue;
            int degree=root+idx[(k+2*(j%2))%8];
            add(Glass,fold(pitch(degree),k%2?66:61),.25*k,.205,
                k%4==0?.153:.093,k%2?.63:-.57);
        }
        if(!soft||j==3) {
            for(int n=0;n<4;n++) {
                if(full||n%2==0) perc(Kick,34,n,.55);
                if(n%2) perc(Snare,50,n,.345,-.09);
                perc(Hat,80,n+.5,.15,.32);
                if(full) perc(Hat,85,n+.02,.084,-.19);
            }
            if(fill) for(int n=0;n<3;n++) perc(Snare,52,3.25+.25*n,.118+.049*n,.25-n*.23);
            else if((bar+track)%3==0) perc(Kick,35,2.75,.35);
        }
    } else if(game==2) {
        // A rocking 6/8 accompaniment. The harp alternates with woodwinds.
        add(Bass,bass,0,1.34,.32);
        add(Lute,bass+7,1.5,1.21,.285,-.22);
        const int a[]={0,4,7,2,4,7},b[]={0,7,4,9,7,4};
        for(int n=0;n<6;n++) {
            int d=root+((group+j)%2?a[n]:b[n]);
            if(soft&&n==4) continue;
            add(Lute,fold(pitch(d),n==0?49:n==3?54:59),n*.5,.72,n%3==0?.29:.194,
               (n%3-1)*.45);
            if(full&&n%3==1) {
                add(Felt,fold(pitch(d),61),.5*n,.41,.17,.52);
                add(Felt,fold(pitch(d+2),64),.5*n+.024,.4,.143,.31);
            }
        }
        if(!soft) {
            perc(Taiko,40,0,.365);
            perc(Wood,71,1.5,.192,-.43);
            if(full) perc(Snare,48,1.5,.195,.17);
            if(j%2) perc(Taiko,45,2.5,.222,.23);
            for(int k=1;k<6;k+=2) perc(Hat,79,.5*k,.084,.37);
        }
    } else if(game==3) {
        // Alternating heavy/light march, low bow ostinato and a brass choir.
        for(int n=0;n<4;n++) {
            bool on=n%2==0;
            if(soft&&!on) continue;
            add(on?Bass:Strings,bass+(on?0:7),n,on?.85:.69,on?.37:.27,-.11);
            add(Strings,bass+12+(on?0:7),n,.54,on?.21:.175,.34);
            if(full) {
                add(Horn,fold(pitch(root+(on?4:2)),51),n,.44,.149,-.45);
                add(Strings,fold(pitch(root+4),56),n+.5,.339,.159,.29);
            }
        }
        if(!soft||j==3) {
            perc(Taiko,34,0,.51);
            perc(Taiko,39,2,.41,.17);
            for(int k=0;k<2;k++) {
                perc(Snare,49,1+2*k,.286,-.35);
                if(full) perc(Snare,47,1.5+2*k,.16,-.17);
            }
            if(fill) for(int n=0;n<6;n++) perc(Snare,50,3.25+n*.125,.094+.022*n,-.38+.11*n);
        }
    } else {
        // The sky chart alternates suspended chords, felt keys and clockwork.
        add(Bass,bass,0,meter-.21,.24);
        int path[]={0,7,9,4,7,11,9,4,8,7};
        for(int n=0;n<meter*2;n++) {
            if((soft&&n%2)||(n==3&&group%2==0)) continue;
            int degree=root+path[(n+track+group)%10];
            int note=fold(pitch(degree),n%2?63:52);
            add(Felt,note,.5*n,.91,n%4==0?.27:.173,n%2?.4:-.44);
            if(full&&n%3==1)
                add(Glass,note+12,.5*n+.078,.88,.088,-.53);
        }
        if(part!=5&&!ending) for(int n=0;n<meter;n++) {
            perc(Wood,n%2?78:71,n,.049,n%2?.51:-.51);
            if(full&&n%2) perc(Hat,82,n+.5,.067,.18);
        }
        if(full) perc(Taiko,37,0,.191);
    }
    if(!soft&&j==0&&(part==2||part==6||group%3==1))
        perc(Cymbal,78,0,game==4?.074:.161,-.14);

    // A second line enters on the ends of phrases. Rhythms are in sixteenths,
    // with the last two slots reserved for a pickup into the following bar.
    constexpr int pattern[5][4][8] = {
        {{0,4,6,11,-1,-1,-1,-1},{0,3,8,13,-1,-1,-1,-1},
         {2,4,7,10,12,14,-1,-1},{0,6,8,-1,-1,-1,-1,-1}},
        {{0,3,6,8,11,14,-1,-1},{0,2,5,7,10,12,15,-1},
         {2,4,6,9,10,12,14,-1},{0,3,6,10,14,-1,-1,-1}},
        {{0,4,6,8,10,-1,-1,-1},{0,2,4,6,9,10,-1,-1},
         {0,3,6,8,10,-1,-1,-1},{0,4,6,-1,-1,-1,-1,-1}},
        {{0,3,4,8,12,-1,-1,-1},{0,2,4,7,8,11,12,-1},
         {0,4,6,8,12,14,-1,-1},{0,6,8,12,-1,-1,-1,-1}},
        {{0,6,11,16,-1,-1,-1,-1},{2,4,9,12,17,-1,-1,-1},
         {0,5,8,14,16,18,-1,-1},{0,6,10,16,-1,-1,-1,-1}}
    };
    constexpr int timbre[5][4]={
        {Flute,Koto,Reed,Strings}, {Lead,Glass,Reed,Haze},
        {Reed,Flute,Lute,Strings}, {Horn,Strings,Horn,Reed}, {Chime,Felt,Glass,Haze}
    };
    int rhythm=soft?3:(j+(track+part)%3+group/3)%4;
    const int* steps=pattern[game][rhythm];
    int lead=timbre[game][soft?1:verseB?2:part==1?1:0];
    int bend=verseB?2:part==2?1:part==5?-2:0;
    int count=0;
    while(count<8&&steps[count]>=0&&steps[count]<beatCount) ++count;
    for(int n=0;n<count;n++) {
        if(opening&&j<2&&n>0) continue;
        if(ending&&j==2&&n>1) break;
        if(j==3&&n>=count-1&&group%2==0) continue;
        int slot=steps[n],next=n+1<count?steps[n+1]:beatCount;
        double at=slot*.25,space=(next-slot)*.25;
        int motive=(3*j+n+((track+game)%3)*2)%12;
        if(verseB) motive=(11-motive+3*(group%2))%12;
        int degree=hook[track][motive]+bend;
        if(part==4) degree=10-degree;
        if(part==7&&n==1) degree+=2;
        if(n==0||slot==8||(game==2&&slot==6)) {
            // Voice lead to the nearest triad note on accented beats.
            int best=degree,gap=20;
            for(int a=-1;a<=2;a++) for(int z=0;z<=4;z+=2) {
                int cand=root+z+a*7,diff=abs(cand-degree);
                if(diff<gap){best=cand;gap=diff;}
            }
            degree=best;
        }
        if(j==3&&n==count-2&&root==0) degree=7;
        int note=melodyNote(degree);
        while(note>86) note-=12;
        while(note<58) note+=12;
        double duration=space*(game==3?.79:game==4?.99:.907);
        if(soft&&n==count-1) duration*=1.18;
        double gain=(n==0?.46:slot%4==0?.4:.347)*(game==4?.83:1.);
        if(game==0&&n==0&&!soft&&bar%3==1)
            add(Flute,melodyNote(degree-1),-.106,.09,.19,-.07);
        add(lead,note,at,duration,gain,.138*panFlip);
        if(full&&n%3==0) {
            int harmony=melodyNote(degree-2);
            if(harmony>=note) harmony-=12;
            add(timbre[game][3],harmony,at+.018,duration*.94,.141,-.34*panFlip);
        }
        if(part==7&&j%2&&slot%4==0)
            add(game==4?Felt:Strings,note-12,at+.025,duration,.156,-.26);
    }
    if(!opening&&!ending&&!learn&&(j==1||j==3)) {
        int answer=timbre[game][verseB?0:1];
        for(int n=0;n<3;n++) {
            int degree=root+(n==0?4:n==1?2:0);
            int note=fold(melodyNote(degree),57);
            add(answer,note,meter-1.5+n*.5,n==2?.58:.38,.161,-.48*panFlip);
        }
    }
}
} // namespace score

int main(int argc,char** argv) {
    using namespace score;
    if (argc!=3 || std::string(argv[1]).size()!=1 || argv[1][0]<'0' || argv[1][0]>'4') {
        std::cerr<<"usage: score GAME_INDEX OUTPUT_FOLDER\n";
        return 2;
    }
    try {
        for(int j=0;j<=mask;j++) sine[j]=float(std::sin(tau*j/(mask+1)));
        Bank bank;
        for(int i=0;i<12;i++) {
            std::ostringstream path;
            path<<argv[2]<<'/'<<std::setfill('0')<<std::setw(2)<<i<<".wav";
            Song piece(bank,argv[1][0]-'0',i);
            piece.render(path.str());
        }
    } catch(const std::exception& e) {
        std::cerr<<e.what()<<'\n';
        return 1;
    }
    return 0;
}
