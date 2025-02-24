<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="60px">
      <el-form-item label="销售订单类型" prop="orderType" label-width="90px">
        <el-select v-model="queryParams.orderType" placeholder="订单类型" clearable style="width: 120px">
          <el-option v-for="dict in dict.type.sale_order_type" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="销售订单" prop="saleOrderCode" label-width="60px">
        <el-input v-model="queryParams.saleOrderCode" placeholder="请输入销售订单" clearable style="width: 130px"
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="组件号" prop="packingMaterialAssemblyCode" label-width="60px">
        <el-input v-model="queryParams.packingMaterialAssemblyCode" placeholder="请输入组件号" clearable style="width: 130px"
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="物料名称" prop="materialName" label-width="60px">
        <el-input v-model="queryParams.materialName" placeholder="请输入物料名称" clearable style="width: 130px"
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="包材商名称/编码" prop="customerCode" label-width="100px">
        <el-input v-model="queryParams.customerCode" placeholder="包材商名称/NO" clearable style="width: 130px"
          @keyup.enter.native="handleQuery" />
      </el-form-item>

      <el-form-item label="制单时间" label-width="60px">
        <el-date-picker v-model="dateRange" style="width: 200px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        <el-button type="primary" icon="el-icon-download" size="mini" @click="handleExport">导出</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="orderList" >
      <el-table-column label="序号" align="center" type="index"  min-width="60px" />
      <el-table-column label="销售订单" align="center" prop="saleOrderCode" min-width = "150px"></el-table-column>
      <el-table-column label="订单类型" align="center" prop="orderType"  min-width="100px">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sale_order_type" :value="scope.row.orderType" />
        </template>
      </el-table-column>
      <el-table-column label="物料NO" align="center" prop="materialCode"  min-width="150px">
      </el-table-column>
      <el-table-column label="物料名称" align="center" prop="materialName" min-width = "280px">
      </el-table-column>
      <el-table-column label="组件号" align="center" prop="packingMaterialAssemblyCode"  min-width="150px"   show-overflow-tooltip>
      </el-table-column>
      <el-table-column label="销售订单数量" align="center" prop="saleNum" min-width = "90px">
      </el-table-column>
      <el-table-column label="已交付数量" align="center" prop="quantityDelivered" min-width = "100px"></el-table-column>
      <el-table-column label="未交付数量" align="center" prop="remainingGuantity" min-width = "100px"></el-table-column>
      <el-table-column label="交付数量金额" align="center" prop="subtotalMoney" min-width = "90px">
      </el-table-column>
      <el-table-column label="包材商编码" align="center" prop="customerCode"  min-width="100px">
        <!-- <template slot-scope="scope">
          <span>{{ '('+scope.row.customerCode + ')' + scope.row.customerName}}</span>
        </template> -->
      </el-table-column>
      <el-table-column label="包材商名称 " align="center" prop="customerName"  min-width = "150px"/>
      <el-table-column label="到货时间" align="center" prop="arriveTime"  min-width="100px">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.arriveTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
    </el-table>
    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />

  </div>
</template>

<script>
import { saleOrderReportForms } from "@/api/system/sale/order";
export default {
  name: "SaleOrderD",
  dicts: ['sys_normal_disable', 'sale_order_type', 'sale_order_billstatus', 'sale_order_fromtype'],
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
        saleOrderCode: null,
        orderType: null,
        packingMaterialAssemblyCode: null,
        materialName: null,
        customerCode: null,
        dateRange: []
      },
            //新增页面添加物料模板弹出参数
            queryParamsGroupTemplate:{
        pageNum: 1,
        pageSize: 10,
        templateTitle: null,

      },
      //新增页面添加物料弹出库参数
      queryParamsMaterialCode: {
        pageNum: 1,
        pageSize: 10,
        materialName: null,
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
        customerCode: [
          { required: true, message: "企业不能为空", trigger: "blur" }
        ],
        arriveTime: [
          { required: true, message: "时间不能为空", trigger: "blur" }
        ],
        orderType: [
          { required: true, message: "请选择销售订单类型", trigger: "blur" }
        ],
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
      saleOrderReportForms(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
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
        this.download('/system/sale/order/saleOrderReportFormsExcel', {
          ...this.queryParams
        }, `销售报表明细_${new Date().getTime()}.xlsx`)
      }

  }
};
</script>
