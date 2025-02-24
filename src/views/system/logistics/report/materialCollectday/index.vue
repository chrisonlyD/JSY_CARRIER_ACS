<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">

      <el-form-item label="物料名称/编号" prop="materialCode" label-width="90px">
        <el-input
          v-model="queryParams.materialCode"
          placeholder="请输入物料名称/编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
<!--      <el-form-item label="存货地点" prop="topName" label-width="90px">-->
<!--        <el-input-->
<!--          v-model="queryParams.topName"-->
<!--          placeholder="请输入存货地点"-->
<!--          clearable-->
<!--          @keyup.enter.native="handleQuery"-->
<!--        />-->
<!--      </el-form-item>-->
      <el-form-item label="存货地点" prop="topName">
        <el-select v-model="queryParams.topName"  placeholder="请选择存货地点"  @change="getparentName()" clearable filterable>
          <el-option v-for="(item) in topNameList" :label="item" :key="item" :value="item"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="存货库区" prop="stockAddress">
        <el-select v-model="queryParams.stockAddress" placeholder="请选择存货库区" clearable filterable>
          <el-option v-for="(item) in stockAddressList" :label="item.stockAddress" :key="item.stockAddress" :value="item.stockAddress" clearable></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 240px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"

        >导出</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="summaryDayList" @selection-change="handleSelectionChange">
      <el-table-column label="序号" align="center" type="index" min-width="60"/>
      <el-table-column label="物料编号" align="center" prop="materialCode" min-width="130">
      </el-table-column>
      <el-table-column label="物料名称" align="center" prop="materialName" min-width="250px"/>
      <el-table-column label="存货地点" align="center" prop="stockAddress" min-width="130" />
      <el-table-column label="客户类型" align="center" prop="topName" min-width="130" />
      <el-table-column label="期初数量" align="center" prop="srcQty" min-width="100"/>
      <el-table-column label="入库数量" align="center" prop="inQty" min-width="100"/>
      <el-table-column label="出库数量" align="center" prop="outQty" min-width="100"/>
      <el-table-column label="结存数量" align="center" prop="resultQty" min-width="100"/>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />


  </div>
</template>

<script>
import { listCollectDay, listSummayDayDetail, getHistory,getHistorySaleList, delHistory, addHistory, updateHistory,getparentName } from "@/api/system/logistics/report/day";
import {getWarehouse11} from "@/api/system/warehouse";
export default {
  name: "MaterialCollectday",
  data() {
    return {
      // 库房数据
      kwList: [],
      //当前的History
      currentHistory: [],
      stockAddressList:[],
      topNameList:['共丰泸州库房','包材商','泸州老窖'],
      // 日期范围
      dateRange: [],
      // 遮罩层
      loading: false,
      // 选中数组
      ids: [],
      // 显示搜索条件
      showSearch: true,
      // 物料移动记录管理表格数据
      summaryDayList: [],
      // 是否显示弹出层
      open: false,
      // 总条数
      total: 0,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        customerType: null,
        topName: null,
        stockAddress:null,
        materialCode: null,
        materialName: null,
        // 开始与结束日期的值
        dateRange: []
      },
      // 表单参数
      form: {
        // 新增弹框下面表格的数据
        saleList: [],
      },
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    // this.getList();
    // this.getWarehouse();
  },
  methods: {
    /** 查询物料移动记录管理列表 */
    getList() {
      this.loading = true;
      listSummayDayDetail(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.dateRange2 = this.dateRange;
        this.summaryDayList = response.rows;
        this.total = response.total;
        this.loading = false;
      }).catch(error => {
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        pageNum: 1,
        pageSize: 10,
        customerType: null,
        topName: null,
        stockAddress:null,
        materialCode: null,
        materialName: null,
        // 开始与结束日期的值
        dateRange: []
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.dateRange = [];
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('/system/day/sfcDetailListExport', {
        ...this.queryParams
      }, `收发存明细报表_${new Date().getTime()}.xlsx`)
    },
    //仓库树
    getWarehouse() {
        getWarehouse11(this.queryParams).then(response => {
        let arr=[];
        for(let a=0;response.rows.length>a;a++){
            if(response.rows[a].warehouseName=='共丰泸州库房'){
                arr.push(response.rows[a]);
            }
        }
        for(let a=0;response.rows.length>a;a++){
            if(response.rows[a].warehouseName=='泸州老窖'){
                arr.push(response.rows[a]);
            }
        }
        for(let a=0;response.rows.length>a;a++){
            if(response.rows[a].warehouseName!='泸州老窖' && response.rows[a].warehouseName!='共丰泸州库房' ){
                arr.push(response.rows[a]);
            }
        }
        this.kwList = this.handleTree(arr, "id");
      });
    },
    //库存地点下拉列表
    getparentName(){
      this.queryParams.stockAddress=null;
      if(this.queryParams.topName==null || this.queryParams.topName==''){
        this.stockAddressList= [];
        return ;
      }
      getparentName(this.queryParams).then(response => {
        this.stockAddressList= response.data;
        this.stockAddressList.forEach((item,index)=>{
          item.stockAddress=item.parentName
        })
      });
    }

  }
};
</script>
