<?php
$d=new PDO("sqlite:".$argv[1]);$out=[];
foreach($d->query("select name from sqlite_master where type='table' and name not like 'sqlite_%'") as $t){$n=$t[0];
 $cols=$d->query("pragma table_info($n)")->fetchAll(PDO::FETCH_ASSOC);
 $out[$n]=['cols'=>$cols,'rows'=>$d->query("select * from $n")->fetchAll(PDO::FETCH_ASSOC)];}
echo json_encode($out,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);
