cd ~/work/b; K="sleep bio zero mag liver"
for g in key rim back wall; do [ -s out/hd_$g.exr ] || python3 hero.py d .92 44 out/hd_$g.exr $g; done
for k in $K; do python3 prod.py tile $k .9 40 out/tile_$k.png; python3 prod.py spin $k 1.4 40 out/post_${k}_ 0; done
python3 prod.py duo x 1 56 out/duo.png; python3 prod.py macro x .95 32 out/macro.png; python3 prod.py macro dark .8 32 out/dark.png
for g in key rim back wall; do python3 hero.py m .9 40 out/hm_$g.exr $g; done
for k in $K; do for g in key side wall; do python3 prod.py table $k .75 36 out/tab_${k}_$g.exr $g; done; done
for k in $K; do python3 prod.py spin $k .72 16 out/spin_${k}_; done
for k in $K; do python3 prod.py turn $k .9 14 out/turn_${k}_; done
echo ALLDONE
