<template>
    <div class="app-container">
      <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">

        <el-form-item label="物料编码\名称" prop="materialCode" label-width="100px">
          <el-input v-model="queryParams.materialCode" placeholder="请输入物料编码\名称" clearable
            @keyup.enter.native="handleQuery" />
        </el-form-item>

        <el-form-item label="收货单位" prop="customerCode" label-width="60px">
          <el-input v-model="queryParams.customerCode" placeholder="请输入送货单位" clearable
            @keyup.enter.native="handleQuery" />
        </el-form-item>

        <el-form-item label="送货单编号" prop="deliveryCode" label-width="80px">
          <el-input v-model="queryParams.deliveryCode" placeholder="请输入送货单编号" clearable
            @keyup.enter.native="handleQuery" />
        </el-form-item>

        <el-form-item label="订单编号" prop="saleOrderCode" label-width="60px">
          <el-input v-model="queryParams.saleOrderCode" placeholder="请输入订单编号" clearable
            @keyup.enter.native="handleQuery" />
        </el-form-item>

        <el-form-item label="时间" label-width="60px">
          <el-date-picker v-model="dateRange" style="width: 210px" value-format="yyyy-MM-dd" type="daterange"
            range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
          <el-button type="primary" icon="el-icon-download" size="mini" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="orderList" >
        <el-table-column label="序号" align="center" type="index"  min-width="60px"/>
        <el-table-column label="送货单编号" align="center" prop="deliveryCode" min-width = "150px">
        </el-table-column>
        <el-table-column label="订单编号" align="center" prop="saleOrderCode" min-width = "150px">
        </el-table-column>
        <el-table-column label="物料编码" align="center" prop="materialCode"  min-width="150px">
        </el-table-column>
        <el-table-column label="物料名称" align="center" prop="materialName" min-width = "280px">
        </el-table-column>
        <el-table-column label="发货数量" align="center" prop="deliveryNum" min-width = "80px">
        </el-table-column>
        <el-table-column label="已到货数量" align="center" prop="quantityReceived" min-width = "100px">
        </el-table-column>
        <el-table-column label="未到货数量" align="center" prop="nonArrivalNum" min-width = "100px">
        </el-table-column>
        <el-table-column label="收货单位编号" align="center" prop="customerCode" min-width = "150px">
        </el-table-column>
        <el-table-column label="收货单位名称" align="center" prop="customerName" min-width = "150px">
        </el-table-column>
        <el-table-column label="发货时间" align="center" prop="deliveryTime" min-width = "100px">
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
        @pagination="getList" />

    </div>
  </template>

  <script>
  import { deliveryReportDetail } from "@/api/system/logistics/outbound/delivery";
  export default {
    name: "DeliveryDetailReport",
    dicts: ['tb_warehousing_type'],
    data() {
      return {
        aaflag:true,
        addFlagIsShow1: true,
        //新增页面添加物料模板
        totalGroupTemplate: 0,
              // 采购申请单表格
              groupTemplateList: [],
              //是否显示新增页面物料模板弹出层
              openGroupTemplate: false,
                    //新增页面物料模板弹出层标题
        titleGroupTemplate: "",
        pagelist:[],
        materialButten: false,
        loadingTable4: true,
        billStatus: null,
        currentDataId: null,
        addFlag: false,
        showFlag: false,
        dateRange: [],
        // 遮罩层
        loading: true,
        //新增页面添加物料弹出框遮罩层
        loadingTable: true,
        loadingDetail: true,
        materialList: [],
        // 选中数组
        ids: [],
        // 非单个禁用
        single: true,
        // 非多个禁用
        multiple: true,
        // 非多个禁用
        multiple1: true,
        // 非多个禁用
        multiple2: true,
        multiple3: true,
        // 显示搜索条件
        showSearch: true,
        // 总条数
        total: 0,
        //新增页面添加物料弹出库总条数
        totalMaterial: 0,
        // 物料需求单对象表格数据
        orderList: [],
        // 是否显示新增页面添加物料弹出层
        openMaterial: false,
        // 新增页面添加物料弹出层标题
        titleMaterial: "",
        // 弹出层标题
        title: "",
        // 是否显示弹出层
        open: false,
        // 查询企业NO下拉框
        customerList: [],
        // 查询需求单下拉框
        saleDemandList: [],
        // 查询参数
        queryParams: {
          pageNum: 1,
          pageSize: 10,
          materialCode: null,
          customerCode: null,
          saleOrderCode: null,
          deliveryCode: null,
          dateRange: []
        },
        //修改时的回显
        materialPricesList: {
          ids: [],
          customerCode: null,
          orderType: null,
        },
        // 表单参数
        form: {
          arriveTime: null,
          multipleSelection: [],
        },
        // 表单校验
        rules: {
        }
      };
    },
    created() {
      this.getList();
    },
    methods: {
      /** 查询物料需求单对象列表 */
      getList() {
        this.loading = true;
        deliveryReportDetail(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
          this.orderList = response.rows;
          this.total = response.total;
          this.loading = false;

        });
      },


      /** 搜索按钮操作 */
      handleQuery() {
        this.queryParams.pageNum = 1;
        this.getList();
      },
      /** 重置按钮操作 */
      resetQuery() {
        this.dateRange = [];
        this.resetForm("queryForm");
        this.handleQuery();
      },
                            /** 导出按钮操作 */
    handleExport() {
        this.download('/system/outbound/delivery/deliveryReportDetailExcel', {
          ...this.queryParams
        }, `发货报表明细_${new Date().getTime()}.xlsx`)
      }



    }
  };
  </script>
