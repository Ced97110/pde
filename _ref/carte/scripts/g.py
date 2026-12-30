import struct
def pts(g):
    import struct
    def rd(o):
        e='<' if g[o]==1 else '>';t=struct.unpack_from(e+'I',g,o+1)[0]%1000;o+=5;pts=[]
        if t==1: return [struct.unpack_from(e+'2d',g,o)],o+16
        if t==2:
            c=struct.unpack_from(e+'I',g,o)[0];o+=4
            return [struct.unpack_from(e+'2d',g,o+16*i) for i in range(c)],o+16*c
        c=struct.unpack_from(e+'I',g,o)[0];o+=4
        for _ in range(c):
            if t==3:
                k=struct.unpack_from(e+'I',g,o)[0];o+=4;pts+=[struct.unpack_from(e+'2d',g,o+16*i) for i in range(k)];o+=16*k
            else:
                p,o=rd(o);pts+=p
        return pts,o
    return rd(0)[0]
