<template>
	<div id="boardDiv" class="app-container" style="padding:0;min-height: 100%;min-width: 100%;" :style="{width:(allWidth)+'px'}">
		<el-row >
			<el-col :span="24" style="text-align: center">
				<img src="../../../../assets/images/boardTitle.png" style="background: url('../../../../assets/images/boardTitle.png') no-repeat 0px -15px / contain " />
				<div class="time" id="showTime"></div>
			</el-col>
		</el-row>
<!--    <div class="mainbox main-height-cls" style="height: 100%">-->
      <div class="" >
<!--		<ul class="clearfix nav1">-->
      <el-row style="height:65%;">
			<!--调整左侧框宽度-->
<!--			<li style="width: 28%">-->
        <el-col :span="8">
			  <div class="box">
          <div class="boxnav" style="height: 242px;">
          <table class="table1" width="100%" height="232px" border="0" cellspacing="0" cellpadding="0">
          <tbody>
            <tr>
            <th colspan="4" ><div><span class="my_div_span">老窖项目载具总数</span><p style="font-size: 30px;">{{parseInt(form.sum.sum)}}</p></div></th>
            </tr>
            <tr>
            <th rowspan="3"><div ><span class="my_div_span">服务中心库存</span><p class="my_div_p">{{parseInt(form.sum.gfSum)}}</p></div></th>
            <th rowspan="3"><div><span class="my_div_span">老窖包材商库存</span><p class="my_div_p">{{parseInt(form.sum.bcsSum)}}</p></div></th>
            <th rowspan="3"><div><span class="my_div_span">老窖库存</span><p class="my_div_p">{{parseInt(form.sum.jcSum)}}</p></div></th>
            <th rowspan="3"><div><span class="my_div_span">途中数量</span><p class="my_div_p">{{parseInt(form.sum.tzSum)}}</p></div></th>
            </tr>
          </tbody>
          </table>
          </div>
				</div>
				<!--调整左侧图饼框-->
        <div class="box" :style="{height:(allHeight*65/100-262)+'px'}">
          <div class="tit" >老窖包材商库存分布</div>
          <div class=" my_center"  :style="{height:(allHeight*65/100-302)+'px'}" id="echartBcs">
          </div>
        </div>
<!--			</li>-->
        </el-col>
			<!--调整中间地图框-->
<!--			<li style="width: 44%">-->
        <el-col :span="8" style="height:100%">
          <div class="box">
            <div class="boxnav mapc" style=" position: relative" :style="{height:(allHeight*65/100-8)+'px'}">
              <!-- <div class="mapnav">
              <ul>
                <li><div><span>载具总数</span><p>{{parseInt(form.sum.sum)}}</p></div></li>
                <li><div><span>共丰库存</span><p>{{parseInt(form.sum.gfSum)}}</p></div></li>
                <li><div><span>包材商库存</span><p>{{parseInt(form.sum.bcsSum)}}</p></div></li>
                <li><div><span>酒厂库存</span><p>{{parseInt(form.sum.jcSum)}}</p></div></li>
                <li><div><span>途中数量</span><p>{{parseInt(form.sum.tzSum)}}</p></div></li>
                <li><div><span>当日到货</span><p>{{parseInt(form.sum.arrSum)}}</p></div></li>
                <li><div><span>当日不良品</span><p>{{parseInt(form.sum.blpSum)}}</p></div></li>
                <li><div><span>当日出库</span><p>{{parseInt(form.sum.delSum)}}</p></div></li>
                </ul>
              </div> -->
              <div class="map" id="map"></div>
            </div>
          </div>
<!--			</li>-->
        </el-col>
<!--			<li style="width: 28%">-->
        <el-col :span="8">
        <div class="box">
          <div class="boxnav parent-container" style="height: 242px;">
            <el-row class="child-container" >
              <el-col :span="8"><div class="my_box_div"><span class="my_div_span">当日到货</span><p class="my_div_p2">{{parseInt(form.sum.arrSum)}}</p></div></el-col>
              <el-col :span="8"><div class="my_box_div"><span class="my_div_span">当日不良品</span><p class="my_div_p2">{{parseInt(form.sum.blpSum)}}</p></div></el-col>
              <el-col :span="8"><div class="my_box_div"><span class="my_div_span">当日出库</span><p class="my_div_p2">{{parseInt(form.sum.delSum)}}</p></div></el-col>
            </el-row>
<!--            <div class="mapnav">-->
<!--              <table class="table1" width="100%" height="232px" border="0" cellspacing="0" cellpadding="0">-->
<!--                <tbody>-->
<!--                <tr style="width:100%;height: 100%;">-->
<!--                  <th rowspan="3"  class="parent-container"><div class="child-container"><span>当日到货</span><p style="font-size: 22px;">{{parseInt(form.sum.arrSum)}}</p></div></th>-->
<!--                  <th rowspan="3" ><div><span>当日不良品</span><p style="font-size: 22px;">{{parseInt(form.sum.blpSum)}}</p></div></th>-->
<!--                  <th rowspan="3" ><div><span>当日出库</span><p style="font-size: 22px;">{{parseInt(form.sum.delSum)}}</p></div></th>-->
<!--                </tr>-->
<!--                </tbody>-->
<!--              </table>-->
<!--            </div>-->
          </div>
        </div>


				<div class="box" :style="{height:(allHeight*65/100-262)+'px'}">
				<div class="tit">共丰服务中心库存分布</div>
				<div class="my_center" :style="{height:(allHeight*65/100-302)+'px'}" id="echartsKq">
					<!-- <ul class="ybp clearfix"> -->
					<!-- <span  id="main" style="height: 250px;width: 125;"></span> -->
					<!-- <li  id="echart6"></li>
					<li   id="echart7"></li>
					<li  id="echart8"></li> -->
					<!-- </ul> -->
				</div>
				</div>

<!--			</li>-->
        </el-col>
<!--			</ul>-->
      </el-row>
      <el-row style="height:35%;">
			<div v-show="showFlag" class="box" style="padding-top: 10px;" id="box1" :style="{height:(allHeight*35/100-30)+'px'}">
				<ul class="clearfix nav2 " style="height:100%">
				<li style="width:35%;height:96%"><div class="tit01" >丢失率</div>
					<div class="ftechart" id="echart2" :style="{width:(allWidth*0.35*0.96)+'px',height:(allHeight*0.35*0.9-60)+'px'}"></div>
					</li>
				<li style="width:30%;height:96%">
					<div class="tit01">月度不良率</div>
					<div class="ftechart" id="echart9" :style="{width:(allWidth*0.3*0.96)+'px',height:(allHeight*0.35*0.9-60)+'px'}"></div>
					</li>
				<li style="width:35%;height:96%">
          <div class="tit01">月转率分析</div>
          <div class="ftechart" id="echart3" :style="{width:(allWidth*0.35*0.96)+'px',height:(allHeight*0.35*0.9-60)+'px'}"></div>
        </li>
				</ul>
			</div>

			<div v-show="!showFlag" class="box" style="padding-top: 10px;" id="box2" :style="{height:(allHeight*35/100-30)+'px'}">
				<ul class="clearfix nav2 " style="height:100%">
				<li style="width:35%;height:96%"><div class="tit01" >老窖包材商库存</div>
					<div class="ftechart" id="echart22" :style="{width:(allWidth*0.35*0.96)+'px',height:(allHeight*0.35*0.9-60)+'px'}"></div>
					</li>
				<li style="width:30%;height:96%">
					<div class="tit01">车辆调度</div>
					<div class="ftechart" id="echart99" :style="{width:(allWidth*0.3*0.96)+'px',height:(allHeight*0.35*0.9-60)+'px'}"></div>
					</li>
				<li style="width:35%;height:96%">
          <div class="tit01">发货计划</div>
          <div class="ftechart" id="echart33" :style="{width:(allWidth*0.35*0.96)+'px',height:(allHeight*0.35*0.9-60)+'px'}"></div>
        </li>
				<!-- <li style="width:20%"><div class="tit01">标题样式</div><div class="ftechart" id="echart4"></div></li> -->
				</ul>
			</div>
        </el-row>
		</div>
	</div>
</template>

<script>
	import * as echarts from 'echarts';
  import store from '@/store'
  import { getInfo} from '@/api/login';
	import '@/assets/styles/board_style.css'
	import '@/assets/com_js/echartsFunction.js'
  // import  {
  //   echarts_16
  //   // ,echarts_1,echarts_4,echarts_7,echarts_8,echarts_15
  //   ,echartsKq
  //   ,echartsBcs
  //   ,echarts_2  //丢失率
  //   ,echarts_9 //月度不良率
  //   ,echarts_3  //月转率分析
  //   ,echarts_22  //老窖包材商库存
  //   ,echarts_99  //车辆调度
  //   ,echarts_33  //发货计划
  // } from "@/assets/com_js/echartsFunction.js";
  import  {
    echarts_16 ,echarts_1,echarts_4,echarts_7,echarts_8,echarts_15
    ,echartsKq
    ,echartsBcs
    ,echarts_2
    ,echarts_9
    ,echarts_3
    ,echarts_22
    ,echarts_99
    ,echarts_33
  } from "@/assets/com_js/echartsFunction.js";

	import { getStatistics } from "@/api/system/webSocket";
	var t = null;
	t = setTimeout(time,1000);
	function time(){
    	clearTimeout(t);//清除定时器
    	var dt = new Date();
      var y=dt.getFullYear();
      var mt=dt.getMonth()+1;
      mt = mt<10?("0"+mt):mt
      var day=dt.getDate();
      day = day<10?("0"+day):day
       	var h=dt.getHours();//获取时
	   	h = h<10?("0"+h):h
       	var m=dt.getMinutes();//获取分
	   	m = m<10?("0"+m):m
       	var s=dt.getSeconds();//获取秒
	   	s = s<10?("0"+s):s
       	document.getElementById("showTime").innerHTML = y+"/"+mt+"/"+day+" "+h+":"+m+":"+s+"";
       	t = setTimeout(time,1000); //设定定时器，循环运行
    }

export default {
  	name: "assembly",
  	data() {
		return{
      allHeight:0,
      allWidth:0,
			showFlag:true,
			timer: null,
			form: {
				sum:[],
				quSums:[],
				bcsSums:[],
				yearMonthPurchaseOrder:[],
				yearMonthSaleOrders:[],
				yearMonthBlps:[]
			},
			url: "ws://192.168.10.101:18080/system/websocket/",
			// url: "ws://192.168.110.5:18080/system/websocket/",
			// url: "ws://192.168.110.4:58080/system/websocket/",
			ws: null,
		}
	},
  created() {
    // this.getList();
    this.allHeight = document.documentElement.clientHeight - 101;//去掉顶部banner图片高度
    this.allWidth = document.documentElement.clientWidth;
    console.log("clientWidth===="+this.allWidth+"    clientHeight==="+this.allHeight);
  },
	mounted(){
    window.addEventListener("resize",this.handResize,true);

    document.getElementById("boardDiv").style.height = (this.allHeight-70)+"px";
    document.getElementById("boardDiv").style.width = (this.allWidth-50)+"px";
		 this.initWebSocket();
		// this.getTime();
		 this.drawECharts();
		 this.getStatistics1();
		 this.ngAfterViewInit();
    //画静态图型
     this.drawTj();
	},
	destroyed(){
      window.removeEventListener("resize",this.handResize,true);
		  this.ws.close();
	},
  	methods: {
		handResize(){
		location.reload();
		},
		flushTime(){
			clearTimeout(timer);//清除定时器
			dt = new Date();
			var y=dt.getFullYear();
			var mt=dt.getMonth()+1;
			var day=dt.getDate();
			var h=dt.getHours();//获取时
			var m=dt.getMinutes();//获取分
			var s=dt.getSeconds();//获取秒
			document.getElementById("showTime").innerHTML = y+"/"+mt+"/"+day+" "+h+":"+m+":"+s+"";
			timer = setTimeout(time,1000); //设定定时器，循环运行
		},
		getTime(){
    		timer = setTimeout(flushTime,1000);//開始运行
		},
		drawECharts(){
			//echarts_1();
			//echarts_2();
			//echarts_3();
			//echarts_4();
			// echarts_5();
			// echarts_6();
			// echarts_7();
			// echarts_8();
			//echarts_9();
			//
			echarts_16();
		},
		//去到后面websoukct返回的数据
		getStatistics1(){
			getStatistics().then(response => {
			});
		},

		initWebSocket(){
			if (!!window.WebSocket && window.WebSocket.prototype.send){
				console.log("您的浏览器支持Websocket通信协议")
			}else{
				alert("您的浏览器不支持Websocket通信协议,请使用Chrome或者Firefox浏览器！")
			}
			const wsuri = this.url+store.getters.userid;
			this.ws = new WebSocket(wsuri);
			this.ws.onopen = function (event) {};
			this.ws.onclose = function (event) {};
			this.ws.onmessage = this.webSocketMessage
		},

		webSocketMessage(event){
			let self_ = this
			if(event.data.search("websoketConnectSuccess") == -1){
				var obj1=JSON.parse(event.data + "\n");
				self_.form.sum =obj1.sum;
				//各个区域数量
				self_.form.quSums=obj1.quSums;
				let a = [];
				for(let i=0;i<this.form.quSums.length;i++){
					var o = new Object();
					o.value=parseInt(self_.form.quSums[i].kqNum)
				    o.name=self_.form.quSums[i].quName
					a[i]=o;
				}
				echartsKq(a);

				//前10bcs
				self_.form.bcsSums=obj1.bcsSums;
				let b = [];
				for(let i=0;i<this.form.bcsSums.length;i++){
					var o = new Object();
					o.value=parseInt(self_.form.bcsSums[i].bcsNum)
					o.name=self_.form.bcsSums[i].bcsName
					b[i]=o;
				}
				echartsBcs(b);

				// //丢失率
				// self_.form.yearMonthPurchaseOrder=obj1.yearMonthPurchaseOrder;
				// let c=self_.form.yearMonthPurchaseOrder
				// echarts_2(c);
				// //月度不良率
				// self_.form.yearMonthSaleOrders=obj1.yearMonthSaleOrders;
				// let d=self_.form.yearMonthSaleOrders
				// echarts_3(d);
				// //月转率分析
				// self_.form.yearMonthBlps=obj1.yearMonthBlps;
				// let f=self_.form.yearMonthBlps
				// echarts_9(f);
				//老窖包材商库存
				echarts_22(b);
				// //车辆调度
				// echarts_33(d);
				// //发货计划
				// echarts_99(f);

				self_.$forceUpdate();
			}
		},
    drawTj(){
      //丢失率
      // this.form.yearMonthPurchaseOrder=obj1.yearMonthPurchaseOrder;
      // let c=self_.form.yearMonthPurchaseOrder
      let  c = [];
      echarts_2(c);
      //月度不良率
      // self_.form.yearMonthSaleOrders=obj1.yearMonthSaleOrders;
      // let d=self_.form.yearMonthSaleOrders
      let  d = []
      echarts_3(d);
      //月转率分析
      // self_.form.yearMonthBlps=obj1.yearMonthBlps;
      // let f=self_.form.yearMonthBlps
      let  f = []
      echarts_9(f);
      //老窖包材商库存
      // let  b = [];
      // echarts_22(b);
      //车辆调度
      echarts_33(d);
      //发货计划
      echarts_99(f);
    },

		switchTj(){
			if(this.showFlag===false){
				 this.showFlag=true;
				// document.getElementById("box1").style.display='none';
				// document.getElementById("box2").style.display='block';
			}else{
				this.showFlag=false;
				// document.getElementById("box2").style.display='none';
				// document.getElementById("box1").style.display='block';
			}

		},

		ngAfterViewInit() {
			setInterval(this.switchTj,15000);
    }

	}
}

</script>
<style lang="scss">
  html, body {
    height: 100%;
  }
  .full-screen-content {
    min-height: calc(100% - 80px);  /* 减去页脚高度 */
  }
  .main-height-cls {
    min-height: calc(100% - 101px);  /* 减去页脚高度 */
    border: 1px solid #e6e6e6;
  }
  .my_center {
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .parent-container{
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
  }
  .child-container{
    flex-grow: 1;
  }
.my_box_div{
  margin: 46px auto;
  background: url(../../../../assets/images/bg1.png) no-repeat;
  background-size:100% auto;
  width: 160px;
  height:150px;
  text-align: center;
  padding: 20px 0;
}
  .my_div_span{
    font-size: 18px;
    opacity: .8
  }
  .my_div_p{
    font-size: 24px; font-weight: bold; padding-top: 2px;margin-top: 5px;
  }
  .my_div_p2{
    font-size: 24px; font-weight: bold; padding-top: 5px;margin-top: 20px;
  }
</style>
