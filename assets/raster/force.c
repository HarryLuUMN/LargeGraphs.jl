// Screen-space springs, velocities and repulsion. Each level covers the cells
// outside the finer level's 3x3 neighborhood, so no source is counted twice.
typedef struct { float x, y; } point;
typedef struct { float x, y; int mass, head; } cell;
typedef struct { int a, b; float bias, stiffness; } spring;

static inline int imin(int x,int y){ return x<y ? x:y; }
static inline int imax(int x,int y){ return x>y ? x:y; }

void prepare(int *links, int m, int *degree, spring *edges) {
    for(int i=0;i<2*m;i++)degree[links[i]]++;
    for(int i=0;i<m;i++){
        int a=links[2*i], b=links[2*i+1], na=degree[a], nb=degree[b];
        edges[i]=(spring){a,b,(float)na/(na+nb),1.f/imin(na,nb)};
    }
}

static inline void repel(point *f, float dx, float dy, float weight, int id) {
    float r=dx*dx+dy*dy;
    if(r<1.f){
        if(r<1e-12f) {
            dx=(id&1)?.6f:-.6f;
            dy=(id&2)?.8f:-.8f;
            r=1.f;
        } else r=__builtin_sqrtf(r);
    }
    float k=weight/r;
    f->x+=dx*k;
    f->y+=dy*k;
}

static inline int ix(float x,float lo,float scale,int w) {
    return imin(w-1,imax(0,(int)((x-lo)*scale)));
}

static void charge(point *p, point *v, int n, cell *grid, int *next, int w, float q) {
    float x0=p[0].x, y0=p[0].y, x1=x0, y1=y0;
    for(int i=1;i<n;i++) {
        if(p[i].x<x0)x0=p[i].x;
        if(p[i].x>x1)x1=p[i].x;
        if(p[i].y<y0)y0=p[i].y;
        if(p[i].y>y1)y1=p[i].y;
    }
    float span=x1-x0>y1-y0?x1-x0:y1-y0;
    float scale=w/(span<1.f?1.f:span);
    __builtin_memset(grid,0,w*w*sizeof(cell));
    for(int i=0;i<n;i++) {
        int x=ix(p[i].x,x0,scale,w), y=ix(p[i].y,y0,scale,w);
        cell *c=grid+y*w+x;
        next[i]=c->head;
        c->head=i+1;
        c->mass++;
        c->x+=p[i].x;
        c->y+=p[i].y;
    }
    cell *g=grid;
    for(int d=w;d>2;d/=2){
        cell *parent=g+d*d;
        for(int y=0;y<d;y+=2)for(int x=0;x<d;x+=2){
            cell *a=g+y*d+x, *b=a+d;
            parent[(y/2)*(d/2)+x/2]=(cell){a[0].x+a[1].x+b[0].x+b[1].x,
                a[0].y+a[1].y+b[0].y+b[1].y,a[0].mass+a[1].mass+b[0].mass+b[1].mass,0};
        }
        g=parent;
    }
    for(cell *c=grid;c<g+4;c++)if(c->mass>1){
        c->x/=c->mass;
        c->y/=c->mass;
    }
    for(int i=0;i<n;i++){
        float x=p[i].x,y=p[i].y;
        point f={0,0};
        int cx=ix(x,x0,scale,w), cy=ix(y,y0,scale,w);
        for(int a=imax(0,cy-1);a<=imin(w-1,cy+1);a++)
            for(int b=imax(0,cx-1);b<=imin(w-1,cx+1);b++){
                const cell *c=grid+a*w+b;
                if(c->mass>128){
                    int self=(cx==b && cy==a);
                    repel(&f,x-c->x,y-c->y,c->mass-self,i);
                } else for(int j=c->head-1;j>=0;j=next[j]-1){
                    if(i!=j)repel(&f,x-p[j].x,y-p[j].y,1.f,i);
                }
            }
        const cell *cells=grid;
        for(int d=w;d>2;d/=2,cx>>=1,cy>>=1){
            int ymin=imax(0,(cy&~1)-2), ymax=imin(d,(cy&~1)+4);
            int xmin=imax(0,(cx&~1)-2), xmax=imin(d,(cx&~1)+4);
            for(int a=ymin;a<ymax;a++)for(int b=xmin;b<xmax;b++){
                if(a>=cy-1 && a<=cy+1 && b>=cx-1 && b<=cx+1)continue;
                const cell *c=cells+a*d+b;
                if(c->mass)repel(&f,x-c->x,y-c->y,c->mass,i);
            }
            cells+=d*d;
        }
        v[i].x+=f.x*q;
        v[i].y+=f.y*q;
    }
}

void tick(point *p, point *v, int n, spring *edges, int m, int *next, cell *grid, int w,
          float alpha, float strength, float distance, float ox, float oy, int pinned) {
    for(int i=0;i<m;i++){
        spring e=edges[i];
        int a=e.a,b=e.b;
        float x=p[b].x+v[b].x-p[a].x-v[a].x, y=p[b].y+v[b].y-p[a].y-v[a].y;
        float r=__builtin_sqrtf(x*x+y*y);
        if(r<1e-6f){x=(i&1)?1.f:-1.f;y=0;r=1.f;}
        float k=alpha*e.stiffness*(1-distance/r);
        x*=k;y*=k;
        v[b].x-=x*e.bias;v[b].y-=y*e.bias;
        v[a].x+=x*(1-e.bias);v[a].y+=y*(1-e.bias);
    }
    if(strength>0)charge(p,v,n,grid,next,w,alpha*strength);
    double mx=0,my=0;
    for(int i=0;i<n;i++){mx+=p[i].x;my+=p[i].y;}
    float dx=mx/n-ox, dy=my/n-oy;
    for(int i=0;i<n;i++){
        if(i==pinned){v[i]=(point){0,0};continue;}
        v[i].x*=.6f;v[i].y*=.6f;
        p[i].x+=v[i].x-dx;
        p[i].y+=v[i].y-dy;
    }
}
