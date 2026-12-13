"""Exhibition pieces built in Blender. Length axis = X, height = Z.
Loaded by landmarks.py in the same modelling context.
"""

def radiodont():
    g=Craft('anomalocaris')
    shell,ventral,rim,shadow='be6640','e1a65e','edb36f','783a29'
    # Tapered, slightly flexed trunk.
    def center(t):
        return v(-2.61+t*5.44,.39*sin((t-.11)*pi*1.48),.16*sin(t*1.32*pi)+.77*t**3)
    def radius(t):
        return .68*(1-t**1.42)+.115
    def ring(t,a):
        r=radius(t)
        return center(t)+v(0,r*cos(a),r*.62*sin(a))
    for j in range(14):
        a=j/14;b=(j+1)/14
        for i in range(22):
            k=tau*i/22
            col=rgb(shell if i<11 else ventral, .85+.14*sin(i*pi/22)+.08*cos(j*1.28))
            g.quad(ring(a,k),ring(a,k+tau/22),ring(b,k+tau/22),ring(b,k),col)
            if i<11:
                g.span(ring(a,k),ring(a,k+tau/22),.029,.025,rim,5,False,False)
        # Swimming flaps and dorsal gill blades
        for s in [-1,1]:
            r=radius(a)
            long=(.61+r)*(.62+.41*sin(.23+j*.214))
            def flap(t,u):
                return center(a+t*.077)+v(u*(.4+.32*t)+t*.24,s*(.49*r+long*u*(.78+.31*sin(pi*t))),
                   -.136*r+.13*sin(u*pi)+u*.23*sin(j*.79)-.09*u*t)
            for ii in range(4):
                for kk in range(5):
                    t=ii/4;u=kk/5
                    g.quad(flap(t,u),flap(t+.25,u),flap(t+.25,u+.2),flap(t,u+.2),
                        rgb('d47e46' if ii<3 else 'b15336',.76+u*.29))
            g.cord([flap(t,1) for t in (0,.25,.5,.75,1)],.023,'673f35')
            for k in range(4):
                start=center(a)+v(k*.066,.21*r*s,.58*r)
                end=start+v(.186,.46*r*s,.088*r)
                g.span(start,end,.028,.009,'e5aa6b',5,False,False)
    head=center(.019)
    g.oval(head,(.776,.847,.49),shell,32,15)
    g.oval(head+v(-.3,0,.154),(.634,.866,.331),'ce7842',30,15)
    # An oral cone, compound eyes and the two jointed frontal appendages.
    for k in range(28):
        a=k*tau/28
        base=head+v(-.219,0,-.42)
        g.span(base+polar(.42,a),base+polar(.17,a,-.057),.068,.037,'ebc586' if k%5 else 'f3deaa',6)
    g.oval(head+v(-.209,0,-.48),(.177,.177,.044),shadow,20,8)
    for s in [-1,1]:
        eye=head+v(-.21,s*1.127,.466)
        g.span(head+v(.024,s*.45,.1),eye,.12,.088,'9b492e',12)
        g.oval(eye,(.201,.204,.245),'252d3b',22,14)
        g.oval(eye+v(-.116,-.093,.137),(.056,.056,.066),'92c5bd',8,6)
        for n in range(2):
            for i in range(15):
                a=i*tau/15
                g.oval(eye+v(.181*cos(a),.181*sin(a),.047+n*.047),(.019,.019,.023),'526356',5,4)
        def antenna(t):
            return head+v(-.304-1.26*sin(t*2.33),s*(.47+.238*sin(t*pi)),-.059-1.281*(1-cos(t*2.46))*.65)
        for k in range(14):
            a=k/14;z=(k+1)/14
            start,end=antenna(a),antenna(z)
            r=.149-.103*a
            g.span(start,end,r,r*.84,'a54331' if k%2 else 'ba5635',12)
            g.span(start,start.lerp(end,.23),r+.016,r+.007,'ec9857',10)
            g.oval(end,(r*.86,r*.86,r*.86),'803826',9,5)
            if k>1 and k%2==0:
                for delta in (-1,1):
                    a1=-.87+2*a
                    pt=start+v(.37*sin(a1+.4),.064*delta,-.37*cos(a1+.45))
                    g.span(start,pt,.046,.006,rim,7)
    tail=center(1.)
    for s in [-1,1]:
        for j in range(3):
            rot=Matrix.Rotation(s*(.7-.2*j),3,'Z')@Matrix.Rotation(-.68+j*.18,3,'Y')
            g.oval(tail+v(.38+j*.14,s*(.47-j*.114),.34+j*.073),(.89,.188,.047),['b75732','ce6d3d','e8a758'][j],14,7,rot)
    return g.finish()

def bronze_table():
    g=Craft('oxTable')
    body='58766a';gold='b79a5f';dark='324e43';rim='83a68a'
    def cow(o,s,table):
        def m(x,y,z): return o+v(x,y,z)*s
        def oval(p,r,col=body,rot=None,n=18):
            g.oval(m(*p),v(*r)*s,col,n,10,rot)
        def span(a,b,r1,r2,col=body):
            g.span(m(*a),m(*b),r1*s,r2*s,col,12,True)
        if table:
            # A thin, hollowed back with upturned rims, supported by the four legs.
            def dish(t,a,d=0):
                return m(1.5*cos(a)*t,.618*sin(a)*t,1.295+.268*t**2+.114*abs(cos(a))**4*t+d)
            for j in range(8):
                t=j/8
                for i in range(40):
                    a=i*tau/40;b=a+tau/40
                    g.quad(dish(t,a),dish(t+.125,a),dish(t+.125,b),dish(t,b),rgb(body,.87+rnd.random()*.179))
                    g.quad(dish(t,a,-.12),dish(t,b,-.12),dish(t+.125,b,-.12),dish(t+.125,a,-.12),dark)
            for i in range(40):
                a=i*tau/40;b=a+tau/40
                g.span(dish(1,a,-.048),dish(1,b,-.048),.078,.078,rim,8)
                g.span(dish(.956,a,.011),dish(.956,b,.011),.024,.024,gold,6)
        else: oval((.02,0,1.08),(1.186,.414,.43))
        for side in [-1,1]:
            for end in [-1,1]:
                x=end*.959; y=side*.32
                top=(x,y,1.237)
                mid=(x+.054*end,y,.49)
                hoof=(x+.056*end-.048,y,.133)
                oval(top,(.321,.234,.287),body)
                span(top,mid,.211,.101)
                oval(mid,(.114,.115,.161),rim)
                span(mid,hoof,.102,.086,dark)
                oval(hoof,(.151,.098,.114))
                span(hoof,(hoof[0]-.027,y,.011),.123,.14,dark)
        oval((-1.355,0,1.305),(.497,.442,.368),body,Matrix.Rotation(-.28,3,'Y'))
        oval((-1.744,0,1.334),(.355,.352,.514),body,Matrix.Rotation(.422,3,'Y'))
        oval((-1.986,0,1.028),(.259,.278,.192),rim)
        oval((-1.832,0,1.142),(.259,.239,.332),body,Matrix.Rotation(.42,3,'Y'))
        span((-1.907,-.251,.98),(-1.907,.251,.98),.024,.024,dark)
        for side in [-1,1]:
            oval((-1.983,side*.246,1.451),(.102,.073,.084),gold)
            oval((-2.016,side*.293,1.47),(.041,.037,.043),dark)
            oval((-2.187,side*.119,1.08),(.054,.056,.033),dark)
            oval((-1.603,side*.442,1.45),(.189,.287,.071),body,Matrix.Rotation(side*.43,3,'Z'))
            def horn(t):
                return m(-1.687+.329*sin(t*pi)-.386*t,side*(.23+.9*sin(t*1.84)),1.642+.223*sin(t*1.6)+.553*t**3)
            for j in range(17):
                k=j/17
                g.span(horn(k),horn(k+1/17),(.136-.115*k)*s,(.135-.12*k)*s,rgb(rim,.71+k*.44),10,True)
                if j<6:g.span(horn(k),horn(k+.014),(.143-.119*k)*s,(.143-.119*k)*s,gold,10)
        for j in range(11):
            a=tau*j/11
            oval((-1.463+.183*sin(a),.398*cos(a),1.351+.321*sin(a)),(.053,.067,.071),gold,None,7)
    cow(v(0,0,0),1,True)
    cow(v(.203,0,.016),.469,False)
    # A small raised feline figure at the end of the curved tail.
    tail=[v(1.13+.39*sin(t),0,1.327+.315*(1-cos(t))) for t in [i*.208 for i in range(13)]]
    g.cord(tail,.065,rim,8)
    g.oval((1.74,0,1.431),(.245,.2,.45),body,18,10,Matrix.Rotation(-.21,3,'Y'))
    g.oval((1.593,0,1.901),(.231,.217,.194),rim,16,9)
    g.oval((1.405,0,1.837),(.141,.164,.091),body)
    for s in [-1,1]:
        g.oval((1.69,s*.126,2.045),(.068,.079,.085),gold,9,7)
        g.oval((1.448,s*.145,1.947),(.028,.039,.03),dark,9,6)
        g.span((1.732,s*.109,1.6),(1.42,s*.219,1.66),.085,.069,body,9)
        g.span((1.75,s*.129,1.19),(1.449,s*.122,1.006),.096,.066,body,9)
        g.span((1.449,s*.122,1.006),(1.226,s*.162,1.29),.064,.05,rim,8)
        for j in range(5):
            g.span((1.611,s*.191,1.25+j*.107),(1.83,s*.186,1.315+j*.107),.019,.01,dark,6)
    g.cord([v(1.923+.133*sin(i*.21),0,1.16-.061*i) for i in range(15)],.034,rim,7)
    return g.finish()

radiodont()
bronze_table()
