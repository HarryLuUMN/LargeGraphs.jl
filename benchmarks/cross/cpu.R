library(igraph)
library(ragg)
args <- commandArgs(TRUE)
out <- args[1]
rounds <- as.integer(args[2])
draw <- function(xy, ij) {
    lo <- apply(xy,2,min)
    hi <- apply(xy,2,max)
    k <- max((hi-lo)/c(1128,728))
    pos <- sweep(xy,2,(lo+hi)/2,"-") / (400*k)
    g <- make_empty_graph(nrow(xy), directed=FALSE)
    g <- add_edges(g,ij+1L)
    grab <- agg_capture(width=1200,height=800,units="px",res=96,background="white")
    on.exit(dev.off())
    par(mar=rep(0,4),xaxs="i",yaxs="i")
    plot(g,layout=pos,rescale=FALSE,xlim=c(-1.5,1.5),ylim=c(-1,1),asp=1,
         vertex.label=NA,vertex.size=1.2,vertex.color="#2563eb",vertex.frame.color=NA,
         edge.width=1,edge.color="#94a3b8b3",edge.curved=FALSE,margin=0)
    grab(native=TRUE)
}
for (spec in args[-(1:2)]) {
    prefix <- file.path(out,spec)
    xy <- matrix(readBin(paste0(prefix,".xy"),numeric(),2L*as.integer(spec),size=4,endian="little"),ncol=2,byrow=TRUE)
    file <- paste0(prefix,".ij")
    ij <- readBin(file,integer(),file.size(file)/4,size=4,endian="little")
    for (i in 0:rounds) {
        gc()
        t <- proc.time()[3]
        pixels <- draw(xy,ij)
        ms <- 1000*(proc.time()[3]-t)
        ink <- sum(pixels != -1L)
        stopifnot(ink>1000, length(pixels)==960000)
        if (!i) {
            agg_png(paste0(prefix,"-igraph.png"),width=1200,height=800)
            grid::grid.raster(pixels,interpolate=FALSE)
            dev.off()
        }
        cat(sprintf('{"n":%d,"m":%d,"method":"igraph","i":%d,"ms":%.3f,"ink":%d}\n',
                    nrow(xy),length(ij)/2,i,ms,ink),file=file.path(out,"cpu.jsonl"),append=TRUE)
    }
    cat("R complete",spec,"\n")
}
