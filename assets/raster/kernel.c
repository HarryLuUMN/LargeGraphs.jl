// Freestanding wasm32 raster kernel. All offsets are into the instance's memory.
typedef unsigned char byte;
typedef unsigned int u32;
typedef struct { float x, y; } point;

static inline int min(int a,int b) {return a<b?a:b;}
static inline int max(int a,int b) {return a>b?a:b;}
static inline int nearest(float x) {return (int)__builtin_floorf(x+0.5f);}

static inline void over(byte *p, int alpha) {
    *p += ((255-*p)*alpha+128)>>8;
}

// Antialiased line with 16.16 steps. The two inner loops have constant
// strides after inlining. Only clipped strokes need sample bounds checks.
static inline __attribute__((always_inline))
void line(byte *mask, int major, int minor, int along, int across,
          float x, float y, float u, float v) {
    if(x>u) {float t=x;x=u;u=t;t=y;y=v;v=t;}
    if(x==u || u<=0 || x>=major || (y<-.5f && v<-.5f) ||
       (y>minor+.5f && v>minor+.5f))return;
    float slope=(v-y)/(u-x);
    int first=max(0,(int)x), last=min(major,(int)__builtin_ceilf(u));
    int step=nearest(slope*65536);
    int pos=nearest((y+(first+.5f-x)*slope-.5f)*65536);
    int base=first*along;
    if(y>=2 && y<minor-2 && v>=2 && v<minor-2) {
        for(int i=first;i<last;++i, pos+=step, base+=along){
            int a=((pos&65535)*179)>>16;
            byte *p=mask+base+(pos>>16)*across;
            over(p,179-a);
            over(p+across,a);
        }
    } else {
        for(int i=first;i<last;++i, pos+=step, base+=along){
            int row=pos>>16, a=((pos&65535)*179)>>16;
            if((u32)row<(u32)minor)over(mask+base+row*across,179-a);
            if((u32)(row+1)<(u32)minor)over(mask+base+(row+1)*across,a);
        }
    }
}

static inline u32 blend(u32 bg, u32 fg, u32 a) {
    const u32 rb=0xff00ff, g=0xff00;
    u32 b=256-a;
    u32 x=(((bg&rb)*b+(fg&rb)*a+0x800080)>>8)&rb;
    u32 y=(((bg&g)*b+(fg&g)*a+0x8000)>>8)&g;
    return 0xff000000|x|y;
}

void paint(point *p, int n, const u32 *links, int m, byte *mask, u32 *out,
           int w, int h, u32 bg, u32 edge, u32 node, const u32 *colors,
           const byte *tiles, int tile) {
    for(int i=0;i<w*h;i++)mask[i]=0;
    for(int i=0;i<2*m;i+=2){
        point a=p[links[i]], b=p[links[i+1]];
        if(__builtin_fabsf(b.y-a.y)>__builtin_fabsf(b.x-a.x))
            line(mask,h,w,w,1,a.y,a.x,b.y,b.x);
        else
            line(mask,w,h,1,w,a.x,a.y,b.x,b.y);
    }
    u32 palette[256];
    for(int i=0;i<256;i++)palette[i]=blend(bg,edge,i+(i>>7));
    for(int i=0;i<w*h;i++)out[i]=palette[mask[i]];
    for(int k=0;k<n;k++){
        int x=nearest(p[k].x*16), y=nearest(p[k].y*16);
        int left=(x>>4)-tile/2, top=(y>>4)-tile/2;
        if(left>=w || top>=h || left+tile<=0 || top+tile<=0)continue;
        const byte *src=tiles+((y&15)*16+(x&15))*tile*tile;
        u32 fg=colors?colors[k]:node;
        int start=max(0,-left), end=min(tile,w-left);
        for(int j=max(0,-top);j<min(tile,h-top);j++){
            int offset=(top+j)*w+left;
            for(int i=start;i<end;i++){
                u32 a=src[j*tile+i];
                if(a==255)out[offset+i]=fg;
                else if(a)out[offset+i]=blend(out[offset+i],fg,a+(a>>7));
            }
        }
    }
}
