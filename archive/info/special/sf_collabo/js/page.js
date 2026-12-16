/*
 * javascript Document  page.js
 */
 
/**
 *
 * ■環境
 * isLocal,isDebug,isStage...........................ローカル環境,debug環境,stage環境の場合true
 *
 * ■UA
 * isIE7,isIE8.......................................IE7,8の場合true
 * isiOS,isDroid.....................................iOS,Androidの場合true
 * isLAUNCHER,isINGAME,..............................ランチャー環境,インゲーム環境の場合true
 * isPS4Launcher,isPS3Launcher,isWinLauncher.........ランチャー環境(PS4,PS3,Win)の場合true
 * isPS4Game,isPS3Game,isWinGame.....................インゲーム環境(PS4,PS3,Win)の場合true
 * isPS4NF,isPS3NF,isWinNF...........................ネットフロント環境(PS4,PS3,Win)の場合true
 * isHD,isSD.........................................(HD環境,SD環境)の場合true
 * isSP,isNF.........................................(スマホ環境,ネットフロント環境)の場合true
 * isPS3Browser,isPS4Browser,isPSVBrowser............実機フルブラウザ環境(PS3,PS4,PSVITA)の場合true
 *
 * ■UAフィルター
 * .consoleHide......................................ネットフロント環境でのみdisplay:none;
 * .consoleOnly......................................ネットフロント環境でのみdisplay:block;
 * .pcOnly...........................................PC/SP環境でのみdisplay:block;
 * .pcHide...........................................PC/SP環境でのみdisplay:none;
 * .nfPs4Hide........................................ネットフロント環境かつPS4環境のみdisplay:none;
 * .nfPs3Hide........................................ネットフロント環境かつPS3環境のみdisplay:none;
 * .nfWinHide........................................ネットフロント環境かつPC環境のみdisplay:none;
 * .nfPs4Only........................................ネットフロント環境かつPS4環境のみdisplay:block;
 * .nfPs3Only........................................ネットフロント環境かつPS3環境のみdisplay:block;
 * .nfWinOnly........................................ネットフロント環境かつPC環境のみdisplay:block;
 * .spHide...........................................スマホ環境でのみdisplay:none;
 * .spOnly...........................................スマホ環境でのみdisplay:block;
 * .iosHide..........................................iOS環境でのみdisplay:none;
 * .iosOnly..........................................iOSでのみdisplay:block;
 * .droidHide........................................Android環境でのみdisplay:none;
 * .droidOnly........................................Androidでのみdisplay:block;
 * 
**/

/**
 *
 * document.ready
 * 
**/
$(document).ready(function(){
	var txt='ストリートファイターコラボ装備を入手して、いざレスタニアの大地へ！『ドラゴンズドグマ オンライン』';

	var lopt={};
	lopt.title=txt;
	lopt.url=location.href;
	$('a#js-tw').twlink({msg:txt + ' ' + lopt.url + ' #DDON #PS3 #PS4'});
	$('a#js-fb').fblink({url:lopt.url});
	$('a#js-ln').lnlink(lopt);
});
