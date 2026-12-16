/*
 * javascript Document  special.js
 */
 var _jsTxt = '';
/* ============================================ */
/* UA別の読み込みJSファイル */
/* ============================================ */
if(isNF){
	_jsTxt  += '<script type="text/javascript" src="../../../common/js/jquery/jquery-1.4.min.js"></script>';
	_jsTxt  += '<script type="text/javascript" src="../../../info/special/js/campaign.js"></script>';
}
else if(isSP){
	_jsTxt  += '<script type="text/javascript" src="../../../common/js/jquery/jquery-1.11.3.min.js"></script>';
	_jsTxt  += '<script type="text/javascript" src="../../../info/special/js/campaign.js"></script>';
}
else{
	_jsTxt  += '<script type="text/javascript" src="../../../common/js/jquery/jquery-1.11.3.min.js"></script>';
	_jsTxt  += '<script type="text/javascript" src="../../../info/special/js/campaign.js"></script>';
};
document.write(_jsTxt);

 var trace=function(o){console.dir(o)};
