/**
 * お知らせの表示非同期用JS
 */

// ページング用のカウンタ
var count=1;

$(function(){
	syncInt();
});

syncInt = function(){
	btnMoreArrival = document.getElementById('listArrivalMore');
	btnMoreService = document.getElementById('listServiceMore');
	btnMoreEvent   = document.getElementById('listEventMore');
	btnMoreUp      = document.getElementById('listUpMore');
	btnMoreEtc     = document.getElementById('listEtcMore');

	if(btnMoreArrival != null){ btnMoreArrival.onclick = function(){moreList(0);return false}}
	if(btnMoreService != null){ btnMoreService.onclick = function(){moreList(1);return false}}
	if(btnMoreEvent   != null){ btnMoreEvent.onclick   = function(){moreList(2);return false}}
	if(btnMoreUp      != null){ btnMoreUp.onclick      = function(){moreList(3);return false}}
	if(btnMoreEtc     != null){ btnMoreEtc.onclick     = function(){moreList(4);return false}}

}

moreList = function(val) {
//	alert(count);
//	alert(val);
	$.ajax({
		type:"get",
		url:"/api/info/list/"+val+"/"+count,
		success: function(msg) {
//			alert(msg);
			$('#arrival > .newList > ul').append(msg);
			count++;
		}
	});
//	alert('requestInfo(' + val.toLowerCase() + ')');
}

