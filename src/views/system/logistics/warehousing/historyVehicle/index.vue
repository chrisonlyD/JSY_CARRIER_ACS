<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="标签批次号" prop="lotNo" label-width="85px" >
        <el-input
          style="width: 240px"
          v-model="queryParams.lotNo"
          placeholder="请输入标签批次号"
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
      <el-table-column label="标签批次号" align="center" prop="lotNo" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.lotNo }}</a>
        </template>
      </el-table-column>
      <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true" >

        </el-table-column>
        <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" :show-overflow-tooltip="true" />
              <el-table-column label="托盘数量" align="center" key="materialNum" prop="materialNum"  :show-overflow-tooltip="true"  >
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
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryVehicle">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryVehicle">重置</el-button>
        </el-form-item>
        <el-form-item label="托盘数量:" prop="materialNum" >
          <el-input v-model="form.materialNum" disabled style="width: 70px"/>
        </el-form-item>
        <el-form-item label="已绑定:" prop="ybNum" >
          <el-input v-model="form.ybNum" disabled  style="width: 70px"/>
        </el-form-item>
        <el-form-item label="未绑定:" prop="wbNum">
          <el-input v-model="form.wbNum" disabled style="width: 70px" />
        </el-form-item>
     </el-form>
    <el-table  :data="form.vehicleList"  v-loading="loading1"   height="450" @selection-change="handVehicle"  :row-key="getrowkeys" ref="table">
      <el-table-column type="selection"  align="center" :reserve-selection="true"/>
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="载具NO" align="center" prop="vehicleCode" >
      </el-table-column>
      <el-table-column label="物料NO" align="center" prop="materialCode" />
      <el-table-column label="物料名称" align="center" prop="materialName" />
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
import { listHistoryVehicle, listHistoryVehicleMaterialCode ,historyPalletBinding,getybNumBiaoqian} from "@/api/system/logistics/warehousing/arrival";

export default {
  name: "HistoryVehicle",
  dicts: ['tb_warehousing_type'],
  data() {
    return {
      d:null,
      materialNum:null,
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
        lotNo: null,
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

    /** 查询到货单管理列表 */
    getList() {
      this.loading = true;
      listHistoryVehicle(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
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
        lotNo: null,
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
        materialNum:null,
        materialCode:null,
        ybNum:null,
        wbNum:null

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
      this.materialNum=row.materialNum;
      this.queryParams1.materialCode=row.materialCode;
      this.getList1();
      this.reset();
      this.form.materialNum=row.materialNum;
      this.form.lotNo=row.lotNo;
      this.form.materialCode=row.materialCode;
      this.open = true;
      this.title = "托盘详情";
      this.getybNumBiaoqian();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
       /** 查询载具主数据列表 */
      getList1() {
      this.loading1 = true;
      listHistoryVehicleMaterialCode(this.queryParams1).then(response => {
        this.form.vehicleList=response.rows;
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
      let a = Number(this.d)-Number(selection.length)
      this.form.wbNum =a;
    },

    /** 点击确定按钮 */
    submitFormVehicle() {
      this.$modal.confirm('是否确认', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {

      if(Number(this.form.wbNum)< 0){
            this.$modal.msgError("操作失败,选择数量超过未绑定数量");
            return;
          }
      historyPalletBinding(this.form).then(response => {
        this.$modal.msgSuccess("绑定成功");
              this.cancel();
              this.getList();
      });
        }).catch(() => {
        });


    },
    //查询已经绑定数量
    getybNumBiaoqian(){
        getybNumBiaoqian(this.form).then(response => {
          if(response=="0"){
            response=0;
          }
          this.form.ybNum =response;
          this.form.wbNum =Number(this.form.materialNum)-Number(this.form.ybNum)
          this.d =this.form.wbNum;
      });
    }
  }
};
</script>
