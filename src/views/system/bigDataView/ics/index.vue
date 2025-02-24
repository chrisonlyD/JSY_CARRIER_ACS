<script>
import ScreenAdapter from '@/views/system/bigDataView/ScreenAdapter.vue'
import { accumulatedCompletionStatus, accumulatedSituation, accumulateOrderVolume } from '@/api/system/bigDataView'

export default {
  name: 'index',
  components: { ScreenAdapter },
  data() {
    return {
      dayOrderTable: {
        header: ['订单类型', '订单数量', '交付数量', '交付率'],
        data: [],
        rowNum: 3,
        align: ['center', 'center', 'center', 'center']
      },
      moonOrderTable: {
        header: ['订单类型', '订单数量', '交付数量', '交付率'],
        data: [],
        rowNum: 3,
        align: ['center', 'center', 'center', 'center']
      },
      dayOrderFinishTable: {
        header: ['物料NO', '物料名称', '订单数量', '交付数量','交付率'],
        data: [],
        rowNum: 6,
        align: ['center', 'center', 'center', 'center', 'center']
      },
      moonOrderFinishTable: {
        header: ['物料NO', '物料名称', '订单数量', '交付数量','交付率'],
        data: [],
        rowNum: 6,
        align: ['center', 'center', 'center', 'center', 'center']
      },
      orderRatioTable: {
        header: ['物料NO', '物料名称', '订单数量'],
        data: [],
        rowNum: 6,
        align: ['center', 'center', 'center']
      },
      deliverRatioTable: {
        header: ['物料NO', '物料名称', '交付数量'],
        data: [],
        rowNum: 6,
        align: ['center', 'center', 'center']
      }
    }
  },
  mounted() {
    this.initData()
    setInterval(() =>{
      this.initData()
    },60 * 1000)
  },
  methods: {
    initData(){
      accumulatedSituation({
        queryType: 1
      }).then(res =>{
        this.$refs['dayOrderTableRef'].updateRows(res.data.map(item =>{
          return [item.orderTypeName,item.orderQuantity,item.deliveryQuantity,`${item.deliveryRate}%`]
        }))
      })
      accumulatedSituation({
        queryType: 2
      }).then(res =>{
        this.$refs['moonOrderTableRef'].updateRows(res.data.map(item =>{
          return [item.orderTypeName,item.orderQuantity,item.deliveryQuantity,`${item.deliveryRate}%`]
        }))
      })

      accumulatedCompletionStatus({
        queryType: 1
      }).then(res =>{
        this.$refs['dayOrderFinishTableRef'].updateRows(res.data.map(item =>{
          return [item.materialCode,item.materialName,item.orderQuantity,item.deliveryQuantity,`${item.deliveryRate}%`]
        }))
      })
      accumulatedCompletionStatus({
        queryType: 2
      }).then(res =>{
        this.$refs['moonOrderFinishTableRef'].updateRows(res.data.map(item =>{
          return [item.materialCode,item.materialName,item.orderQuantity,item.deliveryQuantity,`${item.deliveryRate}%`]
        }))
      })

      accumulateOrderVolume({
        queryType: 1
      }).then(res =>{
        const data = res.data
        this.$refs['orderRatioTableRef'].updateRows(data.map(item =>{
          return [item.materialCode,item.materialName,item.orderQuantity]
        }))
        this.$refs['deliverRatioTableRef'].updateRows(data.map(item =>{
          return [item.materialCode,item.materialName,item.deliveryQuantity]
        }))
        this.initOrderNumberPic(data.map(item =>{
          return {
            value: item.orderQuantity,
            name: item.materialName
          }
        }).sort((a, b) => Number(b.value) - Number(a.value)).slice(0, 10))
        this.initDeliverNumberPic(data.map(item =>{
          return {
            value: item.deliveryQuantity,
            name: item.materialName
          }
        }).sort((a, b) => Number(b.value) - Number(a.value)).slice(0, 10))
      })
    },
    initOrderNumberPic(data) {
      const chart = this.$echarts.init(this.$refs['orderNumberPicRef'], 'dark')
      chart.setOption({
        title: {
          text: '订单数量占比',
          left: 'center',
          top: '1%',
          textStyle: {
            fontSize: 30
          }
        },
        backgroundColor: 'rgba(0,0,0,0)',
        tooltip: {
          trigger: 'item',
          textStyle: {
            // fontSize: 20
          }
        },
        // legend: {
        //   orient: 'horizontal',
        //   bottom: '10%',
        //   // itemWidth: 40,
        //   // itemHeight: 25,
        //   textStyle: {
        //     // fontSize: 20,
        //   }
        // },
        series: [
          {
            name: 'Access From',
            type: 'pie',
            radius: '65%',
            center: ['50%', '55%'],
            label: {
              // show: false
              fontSize: 20
            },
            labelLine: {
              lineStyle: {
                // width: 4,
              }
            },
            data: data,
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      })
    },
    initDeliverNumberPic(data) {
      const chart = this.$echarts.init(this.$refs['deliverNumberPicRef'], 'dark')
      chart.setOption({
        title: {
          text: '交付数量占比',
          left: 'center',
          top: '1%',
          textStyle: {
            fontSize: 30
          }
        },
        backgroundColor: 'rgba(0,0,0,0)',
        tooltip: {
          trigger: 'item',
          textStyle: {
            // fontSize: 20
          }
        },
        // legend: {
        //   orient: 'horizontal',
        //   bottom: '10%',
        //   // itemWidth: 40,
        //   // itemHeight: 25,
        //   textStyle: {
        //     // fontSize: 20,
        //   }
        // },
        series: [
          {
            name: 'Access From',
            type: 'pie',
            radius: '65%',
            center: ['50%', '55%'],
            label: {
              // show: false
              fontSize: 20
            },
            labelLine: {
              // show: false,
              lineStyle: {
                // width: 4,
              }
            },
            data: data,
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      })
    }
  }
}
</script>

<template>
  <div class="app-container">
    <div class="app-container-layout">
      <div class="header">
        ICS - 载具交付看板
      </div>
      <div class="content">
        <screen-adapter>
          <div class="screen-adapter-content">
            <div class="table-view">
              <dv-border-box-11 title="当日订单累积情况">
                <div class="dv-border-box-11-content">
                  <dv-scroll-board ref="dayOrderTableRef" :config="dayOrderTable" style="width:100%;height:100%"/>
                </div>
              </dv-border-box-11>
              <dv-border-box-11 title="当月订单累积情况">
                <div class="dv-border-box-11-content">
                  <dv-scroll-board ref="moonOrderTableRef" :config="moonOrderTable" style="width:100%;height:100%"/>
                </div>
              </dv-border-box-11>
            </div>
            <div class="table-view">
              <dv-border-box-11 title="当日累积完成情况">
                <div class="dv-border-box-11-content">
                  <dv-scroll-board ref="dayOrderFinishTableRef" :config="dayOrderFinishTable" style="width:100%;height:100%"/>
                </div>
              </dv-border-box-11>
              <dv-border-box-11 title="当月累积完成情况">
                <div class="dv-border-box-11-content">
                  <dv-scroll-board ref="moonOrderFinishTableRef" :config="moonOrderFinishTable" style="width:100%;height:100%"/>
                </div>
              </dv-border-box-11>
            </div>
            <div class="table-view">
              <dv-border-box-13>
                <div class="dv-border-box-13-content">
                  <div class="left">
                    <dv-scroll-board ref="orderRatioTableRef" :config="orderRatioTable" style="width:100%;height:100%"/>
                  </div>
                  <div class="right">
                    <div style="width: 100%;height: 100%;" ref="orderNumberPicRef"></div>
                  </div>
                </div>
              </dv-border-box-13>
              <dv-border-box-13>
                <div class="dv-border-box-13-content">
                  <div class="left">
                    <dv-scroll-board ref="deliverRatioTableRef" :config="deliverRatioTable" style="width:100%;height:100%"/>
                  </div>
                  <div class="right">
                    <div style="width: 100%;height: 100%;" ref="deliverNumberPicRef"></div>
                  </div>
                </div>
              </dv-border-box-13>
            </div>
          </div>
        </screen-adapter>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.app-container {
  padding: 0;
  width: 100%;
  height: 100%;
  background-color: #282C34;
  overflow: hidden;
  position: relative;
}

.app-container-layout{
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;

  padding-bottom: 10px;
  .header{
    flex-shrink: 0;
    height: 40px;
    background-image: url("../../../../assets/images/bigDataView/head_bg.png");
    background-size: 100% 100%;
    text-align: center;
    line-height: 40px;
    color: #ffffff;
    font-weight: bold;
    font-size: 20px;
  }

  .content{
    margin-top: 10px;
    position: relative;
    height: 0;
    flex-grow: 1;
    overflow: hidden;
  }
}



.screen-adapter-content {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.table-view {
  display: flex;

  &:nth-child(1) {
    flex-grow: 1;
  }

  &:nth-child(2) {
    flex-grow: 2;
  }

  &:nth-child(3) {
    flex-grow: 2;
  }


  ::v-deep .dv-border-box-11, .dv-border-box-13 {
    width: 100%;
    height: 100%;
  }
}

.dv-border-box-11-content {
  position: absolute;
  bottom: 15px;
  left: 0;
  right: 0;
  margin: auto;
  color: #ffffff;
  width: calc(100% - 40px);
  height: calc(100% - 75px);
}

.dv-border-box-13-content {
  display: flex;
  position: absolute;
  bottom: 15px;
  left: 0;
  right: 0;
  margin: auto;
  width: calc(100% - 30px);
  height: calc(100% - 35px);

  .left {
    flex-grow: 1;
  }

  .right {
    width: 500px;
  }
}

.table-view {

  ::v-deep .dv-scroll-board {
    .row-item div{
      font-size: 20px;
    }
    .header-item{
      font-size: 22px;
    }
  }
}

</style>
