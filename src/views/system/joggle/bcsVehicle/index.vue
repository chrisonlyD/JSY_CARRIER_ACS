<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="过账单NO" prop="stockMoveCode" label-width="80px" >
        <el-input
          style="width: 150px"
          v-model="queryParams.stockMoveCode"
          placeholder="请输入过账单NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <!-- <el-form-item label="物料NO" prop="materialCode" >
        <el-input
          style="width: 240px"
          v-model="queryParams.materialCode"
          placeholder="请输入物料NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item> -->
      <el-form-item label="创建时间">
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
      </el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="arrivalList" >
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="过账单NO" align="center" prop="stockMoveCode" >
      </el-table-column>
      <el-table-column label="物料NO" align="center" key="tbStockMoveDetail[0].materialCode" prop="tbStockMoveDetail[0].materialCode" :show-overflow-tooltip="true" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.tbStockMoveDetail[0].materialCode }}</a>
        </template>
        </el-table-column>
        <el-table-column label="物料名称" align="center" key="tbStockMoveDetail[0].materialName" prop="tbStockMoveDetail[0].materialName" :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="tbStockMoveDetail[0].materialSpecification" prop="tbStockMoveDetail[0].materialSpecification" :show-overflow-tooltip="true" />
              <el-table-column label="实收数量" align="center" key="tbStockMoveDetail[0].moveNum" prop="tbStockMoveDetail[0].moveNum"  :show-overflow-tooltip="true"  >
        </el-table-column>
      <el-table-column label="创建人" align="center" prop="createBy" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 托盘绑定唯一码 -->
    <el-dialog center :title="title" :visible.sync="open" width="65%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent >
      <el-form :model="queryParams1" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormVehicle" size="mini" icon="el-icon-circle-check"
            :disabled="multiple1">确 定 </el-button>
        </el-form-item>
        <el-form-item label="托盘NO:" prop="vehicleCode">
          <el-input v-model="queryParams1.vehicleCode" placeholder="托盘NO" clearable style="width: 120px"
            @keyup.enter.native="handleQueryVehicle" />
        </el-form-item>
        <el-form-item label="所属企业:" prop="customerCode">
          <el-input v-model="queryParams1.customerCode" placeholder="所属企业" clearable style="width: 120px"
            @keyup.enter.native="handleQueryVehicle" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryVehicle">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryVehicle">重置</el-button>
        </el-form-item>
        <el-form-item label="实收数量:" prop="num" style="width: 70px">
          <el-input v-model="form.num" disabled />
        </el-form-item>
     </el-form>
    <el-table  :data="form.vehicleList"  v-loading="loading1"   height="500" @selection-change="handVehicle"  :row-key="getrowkeys" ref="table">
      <el-table-column type="selection"  align="center" :reserve-selection="true"/>
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="载具NO" align="center" prop="vehicleCode" >
      </el-table-column>
      <el-table-column label="物料NO" align="center" prop="materialCode" />
      <el-table-column label="物料名称" align="center" prop="materialName" />
      <el-table-column label="所属企业NO" align="center" prop="customerCode" />


    </el-table>

    <pagination
      v-show="total1>0"
      :total="total1"
      :page.sync="queryParams1.pageNum"
      :limit.sync="queryParams1.pageSize"
      @pagination="getList1"
    />
  </el-dialog>
  </div>
</template>

<script>
import {listBcsVehicle,vehicleList,bcsdljPalletBinding } from "@/api/system/stockManage/move";
export default {
  name: "BcsVehicle",
  dicts: ['tb_warehousing_type'],
  data() {
    return {
      moveNum:null,
      //表格刷新key
      tableKey: 0,
      // 遮罩层
      loading: true,
      loading1: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      multiple1: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      total1: 0,
      // 到货单管理表格数据
      arrivalList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 日期范围
      dateRange: [],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        stockMoveCode: null,
        sourceType: null,
        customerCode: null,
        arrivalTime: null,
        // 开始与结束日期的值
        dateRange: [],
      },
       // 查询参数
       queryParams1: {
        pageNum: 1,
        pageSize: 10,
        materialName: null,
        vehicleCode: null,
        customerCode:null,
        materialCode:null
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
    this.getList();
  },
  methods: {
    getrowkeys(row) {
    return row.id
},

    /** 查询需要绑定托盘的过账单 */
    getList() {
      this.loading = true;
      listBcsVehicle(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.arrivalList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.queryParams1.pageNum = 1;
      this.queryParams1.customerCode=null;
      this.queryParams1.vehicleCode=null;
      this.queryParams1.materialName=null;
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        stockMoveCode: null,
        sourceType: null,
        refTableName: null,
        refTableCode: null,
        customerCode: null,
        arrivalTime: null,
        defaultStorageLocation: null,
        billDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        multipleSelection:[],
        vehicleList:[],
        num:null,
        materialCode:null,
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

    /** 修改按钮操作 */
    handleUpdate(row) {
      this.moveNum=row.tbStockMoveDetail[0].moveNum;
      this.queryParams1.materialCode=row.materialCode;
      this.getList1();
      this.reset();
      this.form.num=row.tbStockMoveDetail[0].moveNum;
      this.form.stockMoveCode=row.stockMoveCode;
      this.form.materialCode=row.materialCode;
      this.open = true;
      this.title = "托盘详情"
      this.form.stockMoveCode=row.stockMoveCode;
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
       /** 查询载具主数据列表 */
      getList1() {
      this.loading1 = true;
      vehicleList(this.queryParams1).then(response => {
        this.form.vehicleList=response.rows;
        for(let a=0;a<this.form.vehicleList.length;a++){
            this.form.vehicleList[a].customerCode="("+this.form.vehicleList[a].customerCode+")"+this.form.vehicleList[a].customerName
        }
        this.total1 = response.total;
        this.loading1 = false;
      });
    },

        //查询获取载具
     handleQueryVehicle() {
      this.queryParams1.pageNum = 1;
      this.getList1();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
        /** 重置新增表格按钮操作 */
        resetQueryVehicle() {
          this.queryParams1.customerCode=null;
          this.queryParams1.vehicleCode=null;
          this.queryParams1.materialName=null;
          this.handleQueryVehicle();
    },
        //新增页面添加物料按钮表格数据多选框状态改变
      handVehicle(selection) {
      this.form.multipleSelection = selection;
      this.multiple1 = !selection.length
      let a = Number(this.moveNum)-Number(selection.length)
      this.form.num =a;
    },

    /** 点击确定按钮 */
    submitFormVehicle() {
      this.$modal.confirm('是否确认', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          if(this.moveNum!=this.form.multipleSelection.length){
        this.$modal.msgError("操作失败,选择数量与实收数量不一致");
        return false;
      }
      bcsdljPalletBinding(this.form).then(response => {
        this.$modal.msgSuccess("绑定成功");
              this.cancel();
              this.getList();
      });
        }).catch(() => {
        });


    },
  }
};
</script>
